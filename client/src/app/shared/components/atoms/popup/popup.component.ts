import {DIALOG_DATA} from '@angular/cdk/dialog';
import {CommonModule} from '@angular/common';
import {Component, inject} from '@angular/core';
import {IsNotEmptyPipe} from '@shared/pipes/is-not-empty.pipe';

import BoundaryComponent from '../boundary/boundary.component';
import {Popup} from './popup.model';

@Component({
    selector: 'app-popup',
    standalone: true,
    imports: [CommonModule, BoundaryComponent, IsNotEmptyPipe],
    templateUrl: './popup.component.html',
    styleUrls: ['./popup.component.scss'],
})
export class PopupComponent {
    PopupData: Popup = inject(DIALOG_DATA);
}
