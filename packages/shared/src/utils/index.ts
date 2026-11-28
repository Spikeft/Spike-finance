export const generateAvatar = (seed: string, type: 'png' | 'svg' = 'png') => {
    return `https://api.dicebear.com/11.x/avataaars/${type}?seed=${seed}`
}