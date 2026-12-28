import { storage } from '../config/firebase'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'

/**
 * Uploads an array of local file URIs to Firebase Storage.
 * Returns an array of public download URLs.
 * Implements a strict timeout to prevent hanging on lost network.
 */
export const uploadImages = async (uris = [], folder = 'reports') => {
    if (!uris || uris.length === 0) return [];

    const uploadPromises = uris.map(async (uri) => {
        // If it's already a web link (e.g., from an edit), skip upload
        if (uri.startsWith('http')) return uri;

        const response = await fetch(uri);
        const blob = await response.blob();
        
        const filename = `${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
        const storageRef = ref(storage, `${folder}/${filename}`);
        
        // Timeout wrapper for network safety (15 seconds per image)
        const uploadTask = uploadBytes(storageRef, blob);
        const timeout = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Network timeout during upload')), 15000)
        );

        await Promise.race([uploadTask, timeout]);
        
        const downloadUrl = await getDownloadURL(storageRef);
        return downloadUrl;
    });

    try {
        return await Promise.all(uploadPromises);
    } catch (error) {
        console.error('Image upload failed:', error);
        throw error; // Let the UI catch this and stop loading
    }
}
