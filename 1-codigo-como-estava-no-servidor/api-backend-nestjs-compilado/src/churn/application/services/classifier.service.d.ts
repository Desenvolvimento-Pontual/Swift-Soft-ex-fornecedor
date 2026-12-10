import { ChurnConfig } from '../../domain/interfaces/churn-configuration.interface';
import { IndicatorResult } from '../../domain/interfaces/indicator-result.interface';
import { ClassificationResult } from '../../domain/interfaces/classification-result.interface';
export declare class ClassifierService {
    classify(volume: IndicatorResult, interval: IndicatorResult, frequency: IndicatorResult, mix: IndicatorResult, config: ChurnConfig): ClassificationResult;
    private classifyByCount;
    private classifyByScore;
    private getScore;
}
