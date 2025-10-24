import {Pipe, PipeTransform} from '@angular/core';
import {isNotEmpty} from '@codestacks/js-utils/equal';
import {Empty} from '@codestacks/js-utils/equal/types';


@Pipe({
    name: 'isNotEmpty',
    standalone: true
})
export class IsNotEmptyPipe implements PipeTransform {

    /**
     * 判斷是否不為空
     * @param value
     * @param checkOption
     */
    transform<T>(value: T, checkOption?: {
        isZero?: boolean,
        isFalse?: boolean,
    }): value is Exclude<T, Empty> {
        return isNotEmpty(value, checkOption);
    }
}
