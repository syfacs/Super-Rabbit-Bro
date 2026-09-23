export function assign(target, source = {}, skip_types = [undefined]) {
    Object.entries(source).forEach(([key, value]) => {
        if (value === null) {
            if (skip_types.includes(null) || skip_types.includes('null'))
                return;
        }
        else if (skip_types.includes(typeof value) || skip_types.includes(value)) {
            return;
        }
        target[key] = value;
    });
    return target;
}
export function assignMultiple(skip_types = [undefined], target, ...sources) {
    sources.forEach(value => assign(target, value, skip_types));
    return target;
}
