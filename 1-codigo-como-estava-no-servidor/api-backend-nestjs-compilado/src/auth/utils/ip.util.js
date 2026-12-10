"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ipToSubnet = ipToSubnet;
exports.deviceHash = deviceHash;
const net = __importStar(require("net"));
const node_crypto_1 = require("node:crypto");
function ipv4Subnet(ip, prefix = 32) {
    const parts = ip.split('.');
    if (parts.length !== 4)
        return '0.0.0.0/32';
    const ipNum = (parseInt(parts[0]) << 24) +
        (parseInt(parts[1]) << 16) +
        (parseInt(parts[2]) << 8) +
        parseInt(parts[3]);
    const mask = (0xffffffff << (32 - prefix)) >>> 0;
    const networkNum = ipNum & mask;
    const a = (networkNum >>> 24) & 0xff;
    const b = (networkNum >>> 16) & 0xff;
    const c = (networkNum >>> 8) & 0xff;
    const d = networkNum & 0xff;
    return `${a}.${b}.${c}.${d}/${prefix}`;
}
function ipv6Subnet(ip, prefix = 64) {
    try {
        const normalized = ip.toLowerCase().trim();
        let expanded = normalized;
        if (normalized.includes('::')) {
            const parts = normalized.split('::');
            if (parts.length !== 2) {
                return '::/64';
            }
            const left = parts[0].split(':').filter((p) => p.length > 0);
            const right = parts[1].split(':').filter((p) => p.length > 0);
            const missing = 8 - left.length - right.length;
            if (missing < 0) {
                return '::/64';
            }
            const zeros = Array(missing).fill('0000');
            expanded = [...left, ...zeros, ...right].join(':');
        }
        const hextets = expanded.split(':').map((h) => h.padStart(4, '0'));
        if (hextets.length !== 8) {
            return '::/64';
        }
        const hextetsNeeded = Math.ceil(prefix / 16);
        const usedHextets = hextets.slice(0, hextetsNeeded);
        return `${usedHextets.join(':')}::/${prefix}`;
    }
    catch {
        return '::/64';
    }
}
function ipToSubnet(ipRaw) {
    const ip = (ipRaw || '').split(',')[0].trim();
    const fam = net.isIP(ip);
    if (fam === 4) {
        const prefix = Number(process.env.TRUST_IPV4_PREFIX) || 24;
        return ipv4Subnet(ip, prefix);
    }
    if (fam === 6) {
        const prefix = Number(process.env.TRUST_IPV6_PREFIX) || 64;
        return ipv6Subnet(ip, prefix);
    }
    return '0.0.0.0/32';
}
function deviceHash(subnet, userAgent) {
    return (0, node_crypto_1.createHash)('sha256').update(`${subnet}|||${userAgent}`).digest('hex');
}
//# sourceMappingURL=ip.util.js.map