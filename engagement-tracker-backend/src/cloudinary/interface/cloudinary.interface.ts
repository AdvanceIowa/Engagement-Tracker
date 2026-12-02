export interface CloudinaryUploadResult {
    secure_url: string;
    public_id: string;
}

export interface UploadableFile {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
}