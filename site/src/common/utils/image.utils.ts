export const getFullImageUrl = (url: string) => {
  if (!url) return '/no_image.jpg';
  if (url.startsWith('http') || url.startsWith('blob:') || url.startsWith('data:')) return url;
  
  // Normalize path to start with /
  const normalizedUrl = url.startsWith('/') ? url : `/${url}`;
  
  if (normalizedUrl.startsWith('/uploads')) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
    const baseUrl = apiUrl.replace(/\/api$/, '');
    return `${baseUrl}${normalizedUrl}`;
  }
  return normalizedUrl;
};
