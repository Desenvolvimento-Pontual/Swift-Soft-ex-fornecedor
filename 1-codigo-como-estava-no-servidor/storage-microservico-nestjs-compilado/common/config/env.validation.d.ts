declare enum DriverEnum {
    local = "local",
    s3 = "s3"
}
declare class EnvVars {
    PORT: number;
    API_KEYS: string;
    HEALTH_PUBLIC?: string;
    MAX_FILE_SIZE_MB?: number;
    STORAGE_DRIVER: DriverEnum;
    STORAGE_LOCAL_ROOT?: string;
    S3_REGION?: string;
    S3_BUCKET?: string;
    AWS_ACCESS_KEY_ID?: string;
    AWS_SECRET_ACCESS_KEY?: string;
    S3_ENDPOINT?: string;
    S3_FORCE_PATH_STYLE?: string;
    DATABASE_URL: string;
}
export declare function envValidation(config: Record<string, unknown>): EnvVars;
export {};
