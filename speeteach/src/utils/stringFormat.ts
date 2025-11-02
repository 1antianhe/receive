const sliceString = (temp: string, length: number) => {
    return temp.length > length ? temp.slice(0, length) + '...' : temp
}

export { sliceString }