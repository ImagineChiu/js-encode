import {CommonModule} from '@angular/common';
import {Component, Input} from '@angular/core';


@Component({
    selector: 'app-skeleton',
    templateUrl: './skeleton.component.html',
    styleUrls: ['./skeleton.component.scss'],
    standalone: true,
    imports: [CommonModule]
})
class SkeletonComponent {
    @Input() pause?: boolean;
    @Input() primary?: boolean;
}

export default SkeletonComponent;
