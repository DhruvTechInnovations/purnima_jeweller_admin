import { useRef, useState } from "react";
import { ImageIcon } from "lucide-react";

export default function ImageUpload() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [images, setImages] = useState<{ file: File; preview: string }[]>([]);

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    const handleFiles = (files: FileList | null) => {
        if (!files) return;
        const validFiles = Array.from(files).filter(
            (file) =>
                ["image/png", "image/jpeg", "image/jpg"].includes(file.type) &&
                file.size <= 10 * 1024 * 1024
        );

        const previews = validFiles.map((file) => ({
            file,
            preview: URL.createObjectURL(file),
        }));

        setImages((prev) => [...prev, ...previews]);
    };

    return (
        <div className="col-span-2">
            <label className="block text-sm font-medium">Product Images</label>

            {/* Hidden input */}
            <input
                type="file"
                ref={fileInputRef}
                multiple
                accept="image/png, image/jpeg"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
            />

            {/* Upload Box */}
            <div
                onClick={handleClick}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                    e.preventDefault();
                    handleFiles(e.dataTransfer.files);
                }}
                className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-amber-400 transition-colors cursor-pointer"
            >
                <ImageIcon className="w-12 h-12 mx-auto text-gray-400" />
                <p className="mt-2 text-sm text-gray-600">
                    Click to upload or drag and drop
                </p>
                <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
            </div>

            {/* Preview */}
            <div className="mt-4 grid grid-cols-3 gap-4">
                {images.map((img, index) => (
                    <img
                        key={index}
                        src={img.preview}
                        alt="preview"
                        className="w-full h-32 object-cover rounded-md"
                    />
                ))}
            </div>
        </div>
    );
}