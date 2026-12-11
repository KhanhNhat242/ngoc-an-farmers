/**
 * Đánh dấu chữ/ảnh sửa được trong trình sửa trên giao diện của CMS (REQUIREMENTS F14d).
 * Chỉ gắn khi `edit` (trang /xem-truoc); trang thật không có thuộc tính này.
 * `path` là đường dẫn trường trong dữ liệu CMS, vd. "hero.titleLine1", "sections.0.blocks.1.items.2.text".
 * components/cms/EditBridge.tsx đọc các thuộc tính này.
 */
export const cmsText = (edit: boolean | undefined, path: string) => (edit ? { 'data-cms': path } : {})
export const cmsImg = (edit: boolean | undefined, path: string) => (edit ? { 'data-cms-img': path } : {})
