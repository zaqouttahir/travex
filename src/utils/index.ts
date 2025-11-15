
export const getFlagEmoji = (code: string) => {
    const base = 127397
    const country = code.slice(0, 2)
    return country.toUpperCase().split('').map(char => String.fromCodePoint(base + char.charCodeAt(0))).join('')
}