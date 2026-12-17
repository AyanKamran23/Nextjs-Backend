"use server";

// import { uploadBufferToCloudinary } from "@/lib/cloudinary";
import { uploadBufferToCloudinary } from "../lib/cloudinary";

export async function uploadFileAction(formData) {
  try {
    const file = formData.get("file");

    if (!file || typeof file === "string" || file.size === 0) {
      return { success: false, message: "Please select a valid image file." };
    }

    if (!file.type.startsWith("image/")) {
      return { success: false, message: "Only image files are allowed." };
    }

    const maxSizeInBytes = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSizeInBytes) {
      return { success: false, message: "Image size must be under 5MB." };
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadResult = await uploadBufferToCloudinary(buffer);
    console.log("Cloudinary secure_url:", uploadResult.secure_url);

    return {
      success: true,
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
    };
  } catch (error) {
    console.error("Upload error:", error);
    return { success: false, message:"Failed to upload image." };
  }
}