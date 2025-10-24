import {CommonModule} from '@angular/common';
import {Component} from '@angular/core';



@Component({
    selector: 'button[base]',
    template: '<ng-content></ng-content>',
    styleUrls: ['./base-button.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
    ],
    host: {
        type: 'button',
    },
})
class BaseButtonComponent {

}

export default BaseButtonComponent;
