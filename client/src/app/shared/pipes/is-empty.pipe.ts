import {Pipe, PipeTransform} from '@angular/core';
import {isEmpty} from '@codestacks/js-utils/equal';
import {Empty} from '@codestacks/js-utils/equal/types';

@Pipe({
    name: 'isEmpty',
    standalone: true
})
export class IsEmptyPipe implements PipeTransform {

    /**
     * 判斷是否為空
     * @param value
     * @param checkOption
     */
    transform<T>(value: T, checkOption?: {
        isZero?: boolean,
        isFalse?: boolean,
    }): value is Extract<T, Empty>{
        return isEmpty(value, checkOption);
    }
}
