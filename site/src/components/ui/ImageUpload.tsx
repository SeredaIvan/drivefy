'use client';

import React, { useState } from 'react';
import { Upload, message, Button } from 'antd';
import { UploadOutlined, DeleteOutlined } from '@ant-design/icons';
import Image from 'next/image';
import { useUploadFilesMutation } from '@/services/files.api';
import { formatApiError } from "@common";
import { getFullImageUrl } from '@/common/utils/image.utils';
import type { UploadProps } from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';

interface ImageUploadProps {
  entity: string;
  value?: string; // We support single image upload for now (e.g. for car imageUrl)
  onChange?: (url: string) => void;
  className?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ entity, value, onChange, className }) => {
  const [uploadFiles, { isLoading }] = useUploadFilesMutation();
  const [fileList, setFileList] = useState<UploadFile[]>(
    value ? [{ uid: '-1', name: 'image.webp', status: 'done', url: getFullImageUrl(value) }] : []
  );

  const customRequest: UploadProps['customRequest'] = async ({ file, onSuccess, onError }) => {
    const formData = new FormData();
    formData.append('entity', entity);
    formData.append('files', file as File);

    try {
      const response = await uploadFiles(formData).unwrap();
      if (response.data && response.data.length > 0) {
        const uploadedPath = response.data[0].path;
        const uploadedUrl = getFullImageUrl(uploadedPath);
        if (onChange) {
          onChange(uploadedPath); // Return relative path to backend
        }
        setFileList([{ uid: (file as File).name, name: (file as File).name, status: 'done', url: uploadedUrl }]);
        onSuccess?.("ok");
        message.success('Зображення успішно завантажено');
      }
    } catch (error) {
      onError?.(new Error('Помилка завантаження'));
      message.error(formatApiError(error, 'Помилка при завантаженні зображення'));
    }
  };

  const handleRemove = () => {
    setFileList([]);
    if (onChange) {
      onChange('');
    }
  };

  const currentUrl = fileList[0]?.url;

  return (
    <div className={`flex flex-col gap-2 ${className || ''}`}>
      {currentUrl ? (
        <div className="relative w-full h-48 border rounded-lg overflow-hidden group">
          <Image
            src={currentUrl}
            alt="Preview"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Button
              type="primary"
              danger
              icon={<DeleteOutlined />}
              onClick={handleRemove}
            >
              Видалити
            </Button>
          </div>
        </div>
      ) : (
        <Upload
          customRequest={customRequest}
          showUploadList={false}
          accept="image/*"
          maxCount={1}
        >
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-brand-accent transition-colors">
            <UploadOutlined className="text-2xl text-gray-400" />
            <span className="text-gray-500">Натисніть або перетягніть фото</span>
          </div>
        </Upload>
      )}
      {isLoading && <span className="text-sm text-gray-400 mt-1">Завантаження...</span>}
    </div>
  );
};
