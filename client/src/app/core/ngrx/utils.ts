/**
 * Retrieves a value from a nested object using a dot-separated path.
 *
 * @param {object} object The object from which the value should be retrieved.
 * @param {string} path The dot-separated string specifying the path to the desired value.
 * @return {*} The value located at the specified path in the object, or `undefined` if the path does not exist.
 */
export function getByPath(object: any, path: string){
    if(object === null){
        return object;
    }
    const pathArr = path.split('.');

    return pathArr.reduce((prev: any, row) => {
        if(typeof prev === 'undefined' || typeof prev[row] === 'undefined'){
            return undefined;
        }

        return prev[row];
    }, object);
}


/**
 * Sets the value at the specified path of the object. Any missing intermediate object keys are created.
 * If the provided object is null, it returns the object as is.
 *
 * @param {any} object The object to modify.
 * @param {string} path The path of the property to set, defined as a dot-separated string.
 * @param {any} value The value to set at the specified path.
 * @return {any} Returns the modified object.
 */
export function setWith(object: any, path: string, value: any) {
    if(object === null){
        return object;
    }
    const pathArr = path.split('.');

    let index = 0;

    pathArr.reduce((prev: any, row) => {
        index += 1;
        if(typeof prev === 'undefined'){
            prev = {};
        }
        if(typeof prev[row] === 'undefined'){
            prev[row] = {};
        }
        if(pathArr.length === index){
            prev[row] = value;
        }

        return prev[row];
    }, object);

    return object;

}
