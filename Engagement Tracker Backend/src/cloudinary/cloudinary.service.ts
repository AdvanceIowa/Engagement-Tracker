import { BadRequestException, Injectable } from '@nestjs/common';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { ConfigService } from '@nestjs/config';
import { UploadableFile } from './interface';

type CloudinaryResourceType = 'image' | 'raw';

// Cloudinary stores PDFs under the `image` resource type (it can render page
// previews for them); spreadsheets/word docs/CSVs have no preview support and
// must be uploaded as `raw`, or Cloudinary rejects them as invalid images.
const ALLOWED_ATTACHMENT_MIME_TYPES: Record<string, CloudinaryResourceType> = {
    'application/pdf': 'image',
    'text/csv': 'raw',
    'application/vnd.ms-excel': 'raw',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'raw',
    'application/msword': 'raw',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'raw',
};

@Injectable()
export class CloudinaryService {
    constructor(private config: ConfigService) {
        cloudinary.config({
            cloud_name: this.config.get("CLOUDINARY_NAME"),
            api_key: this.config.get("CLOUDINARY_API_KEY"),
            api_secret: this.config.get("CLOUDINARY_API_SECRET"),
        })
    }

    async uploadAttachment(file: UploadableFile) {
        const resourceType = ALLOWED_ATTACHMENT_MIME_TYPES[file.mimetype];
        if (!resourceType) {
            throw new BadRequestException('Only CSV, PDF, XLSX, and Word documents are allowed');
        }

        return new Promise<UploadApiResponse>((resolve, reject) => cloudinary.uploader.upload_stream(
            {
                folder: this.config.get("CLOUDINARY_FOLDER_NAME"),
                resource_type: resourceType,
                use_filename: true,
                filename_override: file.originalname,
            },
            (error, result) => {
                // Cloudinary rejects with a plain { message, http_code } object rather
                // than an Error instance, which the global exception filter can't
                // classify — it falls back to a useless "Unknown error" message.
                if(error) {
                    const normalized = error instanceof Error ? error : new Error(error?.message || 'Cloudinary upload failed');
                    return reject(normalized);
                }
                resolve(result as UploadApiResponse);
        }).end(file.buffer))
    }

    async deleteAttachment(publicId: string, resourceType: CloudinaryResourceType = 'image') {
        return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    }
}
