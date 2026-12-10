"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const storage_client_service_1 = require("../../_common/storage-client/storage-client.service");
const customer_entity_1 = require("../customers/entities/customer.entity");
const negotiation_entity_1 = require("../negotiations/negotiation.entity");
const user_entity_1 = require("../users/user.entity");
const task_checkin_entity_1 = require("./entities/task-checkin.entity");
const task_recurrence_entity_1 = require("./entities/task-recurrence.entity");
const task_entity_1 = require("./entities/task.entity");
let TasksService = class TasksService {
    constructor(taskRepository, negotiationRepository, customerRepository, userRepository, recurrenceRepository, checkInRepository, storage) {
        this.taskRepository = taskRepository;
        this.negotiationRepository = negotiationRepository;
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
        this.recurrenceRepository = recurrenceRepository;
        this.checkInRepository = checkInRepository;
        this.storage = storage;
    }
    async create(createTaskDto, currentUser) {
        const task = new task_entity_1.Task();
        Object.assign(task, createTaskDto);
        task.createdBy = await this.getUserOrFail(currentUser.id);
        task.owner = await this.getUserOrFail(createTaskDto.ownerId);
        await this.applyRelations(task, createTaskDto);
        const { recurrence, ...taskData } = createTaskDto;
        Object.assign(task, taskData);
        const savedTask = await this.taskRepository.save(task);
        if (recurrence) {
            const recurrenceEntity = this.recurrenceRepository.create({
                ...recurrence,
                task: savedTask,
            });
            await this.recurrenceRepository.save(recurrenceEntity);
        }
        return this.findOne(savedTask.id);
    }
    async findAll(query) {
        const page = Math.max(1, Number(query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
        const skip = (page - 1) * limit;
        const orderDirection = query.orderBy === 'asc' ? 'ASC' : 'DESC';
        const queryBuilder = this.taskRepository
            .createQueryBuilder('task')
            .leftJoinAndSelect('task.owner', 'owner')
            .leftJoinAndSelect('task.createdBy', 'createdBy')
            .leftJoinAndSelect('task.auxiliaryUsers', 'auxiliaryUsers')
            .leftJoinAndSelect('task.negotiation', 'negotiation')
            .leftJoinAndSelect('task.customer', 'customer')
            .leftJoinAndSelect('task.recurrence', 'recurrence');
        if (query.filter) {
            queryBuilder.andWhere('(task.title ILIKE :filter OR task.description ILIKE :filter)', { filter: `%${query.filter}%` });
        }
        if (query.status) {
            queryBuilder.andWhere('task.status = :status', { status: query.status });
        }
        if (query.type) {
            queryBuilder.andWhere('task.type = :type', { type: query.type });
        }
        if (query.userId) {
            queryBuilder.andWhere('(owner.id = :userId OR auxiliaryUsers.id = :userId)', { userId: query.userId });
        }
        if (query.ownerId) {
            queryBuilder.andWhere('owner.id = :ownerId', { ownerId: query.ownerId });
        }
        if (query.negotiationId) {
            queryBuilder.andWhere('negotiation.id = :negotiationId', {
                negotiationId: query.negotiationId,
            });
        }
        if (query.customerId || query.companyId) {
            queryBuilder.andWhere('customer.id = :customerId', {
                customerId: query.customerId ?? query.companyId,
            });
        }
        if (query.startDate && query.endDate) {
            queryBuilder.andWhere(`(
          (recurrence.id IS NULL AND DATE(task.scheduledDate) BETWEEN :start AND :end)
          OR
          (recurrence.id IS NOT NULL AND (
            DATE(task.scheduledDate) <= :end AND
            (task.dueDate IS NULL OR DATE(task.dueDate) >= :start)
          ))
        )`, { start: query.startDate, end: query.endDate });
        }
        const [tasks, total] = await queryBuilder
            .orderBy('task.createdAt', orderDirection)
            .skip(skip)
            .take(limit)
            .getManyAndCount();
        return {
            data: tasks,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id) {
        const task = await this.taskRepository.findOne({
            where: { id },
            relations: [
                'owner',
                'createdBy',
                'auxiliaryUsers',
                'negotiation',
                'customer',
                'recurrence',
                'checkIns',
                'checkIns.user',
            ],
        });
        if (!task) {
            throw new common_1.NotFoundException(`Task with ID ${id} not found`);
        }
        return task;
    }
    async update(id, updateTaskDto, currentUser) {
        const task = await this.findOne(id);
        if (task.recurrence &&
            (updateTaskDto.occurrenceDate || updateTaskDto.occurrenceNote)) {
            return this.updateRecurringTaskStatus(id, {
                status: updateTaskDto.status,
                occurrenceDate: updateTaskDto.occurrenceDate ??
                    new Date().toISOString().slice(0, 10),
                note: updateTaskDto.occurrenceNote,
            }, currentUser);
        }
        Object.assign(task, updateTaskDto);
        await this.applyRelations(task, updateTaskDto);
        if (updateTaskDto.ownerId) {
            task.owner = await this.getUserOrFail(updateTaskDto.ownerId);
        }
        const { recurrence, ...taskData } = updateTaskDto;
        Object.assign(task, taskData);
        const savedTask = await this.taskRepository.save(task);
        if (recurrence) {
            const existingRecurrence = await this.recurrenceRepository.findOne({
                where: { task: { id: savedTask.id } },
            });
            if (existingRecurrence) {
                Object.assign(existingRecurrence, recurrence);
                await this.recurrenceRepository.save(existingRecurrence);
            }
            else {
                const recurrenceEntity = this.recurrenceRepository.create({
                    ...recurrence,
                    task: savedTask,
                });
                await this.recurrenceRepository.save(recurrenceEntity);
            }
        }
        return this.findOne(savedTask.id);
    }
    async remove(id) {
        await this.findOne(id);
        return this.taskRepository.softDelete(id);
    }
    async checkIn(taskId, payload, currentUser) {
        const task = await this.findOne(taskId);
        if (task.type !== task_entity_1.TaskType.IN_PERSON_VISIT) {
            throw new common_1.BadRequestException('Check-in so e permitido para visitas presenciais');
        }
        this.assertCanCheckIn(task, currentUser.id);
        const occurrenceDate = payload.occurrence ??
            (task.recurrence
                ? new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10)
                : task.scheduledDate.toISOString().slice(0, 10));
        const existingCheckIn = await this.checkInRepository.findOne({
            where: {
                task: { id: taskId },
                user: { id: currentUser.id },
                occurrenceDate,
            },
        });
        if (existingCheckIn) {
            throw new common_1.BadRequestException('Check-in ja existe para esta ocorrencia');
        }
        const checkIn = this.checkInRepository.create({
            task,
            user: await this.getUserOrFail(currentUser.id),
            occurrenceDate,
            latitude: payload.latitude,
            longitude: payload.longitude,
            accuracy: payload.accuracy,
            note: payload.note,
        });
        const savedCheckIn = await this.checkInRepository.save(checkIn);
        return {
            message: 'Check-in registrado com sucesso',
            data: savedCheckIn,
        };
    }
    async uploadCheckInPhoto(checkinId, photo, currentUser) {
        const checkIn = await this.checkInRepository.findOne({
            where: { id: checkinId },
            relations: ['task', 'task.owner', 'task.auxiliaryUsers', 'user'],
        });
        if (!checkIn) {
            throw new common_1.NotFoundException('Check-in nao encontrado');
        }
        const isCheckInOwner = checkIn.user?.id === currentUser.id;
        const isTaskOwner = checkIn.task?.owner?.id === currentUser.id;
        const isTaskAuxiliary = checkIn.task?.auxiliaryUsers?.some((u) => u.id === currentUser.id);
        if (!isCheckInOwner && !isTaskOwner && !isTaskAuxiliary) {
            throw new common_1.ForbiddenException('Voce nao tem permissao para adicionar foto a este check-in');
        }
        if (!photo) {
            throw new common_1.BadRequestException('Nenhuma foto foi enviada');
        }
        try {
            const uploaded = await this.storage.upload(photo, 'check-in');
            checkIn.photoUrl = uploaded?.streamUrl ?? uploaded?.url ?? uploaded?.id;
        }
        catch {
            throw new common_1.BadRequestException('Nao foi possivel fazer upload da foto. Tente novamente.');
        }
        const updatedCheckIn = await this.checkInRepository.save(checkIn);
        return {
            message: 'Foto adicionada ao check-in com sucesso',
            data: updatedCheckIn,
        };
    }
    async updateRecurringTaskStatus(taskId, payload, currentUser) {
        const task = await this.findOne(taskId);
        if (!task.recurrence) {
            throw new common_1.BadRequestException('Esta funcionalidade e apenas para tarefas recorrentes');
        }
        this.assertCanCheckIn(task, currentUser.id);
        const occurrenceDate = new Date(payload.occurrenceDate);
        if (Number.isNaN(occurrenceDate.getTime())) {
            throw new common_1.BadRequestException('Data de ocorrencia invalida');
        }
        const taskStartDate = new Date(task.scheduledDate);
        const taskEndDate = task.dueDate ? new Date(task.dueDate) : null;
        if (occurrenceDate < taskStartDate) {
            throw new common_1.BadRequestException('Data de ocorrencia nao pode ser anterior a data de inicio da tarefa');
        }
        if (taskEndDate && occurrenceDate > taskEndDate) {
            throw new common_1.BadRequestException('Data de ocorrencia nao pode ser posterior a data de fim da tarefa');
        }
        const existingCheckIn = await this.checkInRepository.findOne({
            where: {
                task: { id: taskId },
                occurrenceDate: payload.occurrenceDate,
            },
        });
        if (existingCheckIn) {
            if (payload.note) {
                existingCheckIn.note = payload.note;
                await this.checkInRepository.save(existingCheckIn);
            }
        }
        else {
            const checkIn = this.checkInRepository.create({
                task,
                user: await this.getUserOrFail(currentUser.id),
                occurrenceDate: payload.occurrenceDate,
                latitude: 0,
                longitude: 0,
                note: payload.note || `Status alterado para ${payload.status}`,
            });
            await this.checkInRepository.save(checkIn);
        }
        task.status = payload.status;
        await this.taskRepository.save(task);
        await this.checkAndResetStatusForFutureOccurrences(task, payload.occurrenceDate);
        return {
            message: `Status da tarefa atualizado para ${payload.status} na data ${payload.occurrenceDate}`,
            data: {
                taskId: task.id,
                status: task.status,
                occurrenceDate: payload.occurrenceDate,
                note: payload.note,
            },
        };
    }
    async applyRelations(task, dto) {
        if (typeof dto.negotiationId !== 'undefined') {
            task.negotiation = dto.negotiationId
                ? await this.getNegotiationOrFail(dto.negotiationId)
                : null;
        }
        if (typeof dto.companyId !== 'undefined') {
            task.customer = dto.companyId
                ? await this.getCustomerOrFail(dto.companyId)
                : null;
        }
        if (typeof dto.contactId !== 'undefined') {
            task.contactId = dto.contactId ?? null;
        }
        if (dto.userIds?.length) {
            task.auxiliaryUsers = await this.userRepository.findBy({
                id: (0, typeorm_2.In)(dto.userIds),
            });
        }
    }
    async getUserOrFail(id) {
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${id} not found`);
        }
        return user;
    }
    async getNegotiationOrFail(id) {
        const negotiation = await this.negotiationRepository.findOne({
            where: { id },
        });
        if (!negotiation) {
            throw new common_1.NotFoundException(`Negotiation with ID ${id} not found`);
        }
        return negotiation;
    }
    async getCustomerOrFail(id) {
        const customer = await this.customerRepository.findOne({ where: { id } });
        if (!customer) {
            throw new common_1.NotFoundException(`Customer with ID ${id} not found`);
        }
        return customer;
    }
    assertCanCheckIn(task, userId) {
        const isOwner = task.owner?.id === userId;
        const isAuxiliary = task.auxiliaryUsers?.some((u) => u.id === userId);
        if (!isOwner && !isAuxiliary) {
            throw new common_1.ForbiddenException('Apenas responsavel ou auxiliar podem fazer esta acao');
        }
    }
    async checkAndResetStatusForFutureOccurrences(task, currentOccurrenceDate) {
        if (!task.recurrence)
            return;
        const currentDate = new Date(currentOccurrenceDate);
        const recurrence = task.recurrence;
        let hasFutureOccurrences = false;
        if (recurrence.type === 'WEEKLY' && recurrence.weekDays) {
            const currentDayOfWeek = currentDate.getDay();
            hasFutureOccurrences = recurrence.weekDays.some((day) => day > currentDayOfWeek);
        }
        else if (recurrence.type === 'MONTHLY' && recurrence.monthDays) {
            const currentDayOfMonth = currentDate.getDate();
            hasFutureOccurrences = recurrence.monthDays.some((day) => day > currentDayOfMonth);
        }
        else if (recurrence.type === 'BIWEEKLY' && recurrence.weekDays) {
            hasFutureOccurrences = true;
        }
        if (hasFutureOccurrences && task.status === task_entity_1.TaskStatus.COMPLETED) {
            task.status = task_entity_1.TaskStatus.PENDING;
            await this.taskRepository.save(task);
        }
    }
};
exports.TasksService = TasksService;
exports.TasksService = TasksService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(task_entity_1.Task)),
    __param(1, (0, typeorm_1.InjectRepository)(negotiation_entity_1.Negotiation)),
    __param(2, (0, typeorm_1.InjectRepository)(customer_entity_1.Customer)),
    __param(3, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(4, (0, typeorm_1.InjectRepository)(task_recurrence_entity_1.TaskRecurrence)),
    __param(5, (0, typeorm_1.InjectRepository)(task_checkin_entity_1.TaskCheckIn)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        storage_client_service_1.StorageClientService])
], TasksService);
//# sourceMappingURL=tasks.service.js.map