package com.smartlibrary.catalog.service;

import com.smartlibrary.common.config.MinioConfig;
import com.smartlibrary.common.exception.BusinessException;
import io.minio.BucketExistsArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.SetBucketPolicyArgs;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class MinioStorageService {

    private static final long MAX_FILE_SIZE = 5L * 1024L * 1024L;
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp"
    );

    private final MinioClient minioClient;
    private final MinioConfig minioConfig;

    public String uploadCover(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw BusinessException.badRequest("EMPTY_FILE", "Vui lòng chọn tệp ảnh bìa sách");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw BusinessException.badRequest("FILE_TOO_LARGE", "Ảnh bìa không được vượt quá 5 MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw BusinessException.badRequest("INVALID_FILE_TYPE", "Chỉ chấp nhận ảnh định dạng JPEG, PNG hoặc WebP");
        }

        String bucket = minioConfig.getBucketName();
        String ext = switch (contentType.toLowerCase()) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
        String objectName = "covers/" + UUID.randomUUID() + ext;

        try (InputStream is = file.getInputStream()) {
            ensureBucketExists(bucket);
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucket)
                            .object(objectName)
                            .stream(is, file.getSize(), -1)
                            .contentType(contentType)
                            .build()
            );
            String baseUrl = StringUtils.hasText(minioConfig.getPublicUrl())
                    ? minioConfig.getPublicUrl()
                    : minioConfig.getEndpoint();
            if (baseUrl.endsWith("/")) {
                baseUrl = baseUrl.substring(0, baseUrl.length() - 1);
            }
            return baseUrl + "/" + bucket + "/" + objectName;
        } catch (BusinessException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Upload anh bia len MinIO that bai", ex);
            throw BusinessException.unprocessable("STORAGE_UPLOAD_FAILED", "Không thể tải ảnh bìa lên MinIO. Vui lòng thử lại sau");
        }
    }

    private void ensureBucketExists(String bucket) throws Exception {
        boolean exists = minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucket).build());
        if (!exists) {
            minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucket).build());
            String policy = """
                    {
                      "Version": "2012-10-17",
                      "Statement": [
                        {
                          "Effect": "Allow",
                          "Principal": {"AWS": ["*"]},
                          "Action": ["s3:GetObject"],
                          "Resource": ["arn:aws:s3:::%s/*"]
                        }
                      ]
                    }
                    """.formatted(bucket);
            minioClient.setBucketPolicy(SetBucketPolicyArgs.builder().bucket(bucket).config(policy).build());
        }
    }
}
