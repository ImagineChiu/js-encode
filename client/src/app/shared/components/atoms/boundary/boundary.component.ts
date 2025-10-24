import {BreakpointObserver} from '@angular/cdk/layout';
import {
    AfterViewInit,
    Component,
    ElementRef,
    EventEmitter, inject,
    Input,
    OnDestroy,
    OnInit,
    Output,
    ViewChild,
} from '@angular/core';
import {IInjectStyle} from '@shared/components/atoms/boundary/boundary.model';
import {Subject, takeUntil} from 'rxjs';
import {environment} from 'src/environments/environment';

import {TOrientationMode} from './types';

@Component({
    selector: 'app-boundary',
    standalone: true,
    templateUrl: './boundary.component.html',
    styleUrls: ['./boundary.component.scss'],
})
class BoundaryComponent implements OnInit, AfterViewInit, OnDestroy {
    @Input() bgColor!: string;
    @Input() enableFrameLight = false;
    @Input() contentClickable = true;
    @Input() isDebug = environment.debug;
    @Input() orientationMode?: TOrientationMode = 'auto';
    @Input() injectStyle?: IInjectStyle;
    @ViewChild('boundary') boundary: ElementRef<HTMLDivElement> | null = null;
    @Output() afterBoundaryInit = new EventEmitter<ElementRef<HTMLDivElement>>();

    private breakpointObserver = inject(BreakpointObserver);
    private destroy$ = new Subject<void>();
    isLandscape = false;


    get _boundaryClass(){
        return {
            backgroundColor: this.bgColor,
            ...this.injectStyle?.['drag-boundary']
        };
    }

    get _contentClass(){
        return {
            ...this.injectStyle?.['content-wrap']
        };
    }

    ngOnInit(): void {
        this.setupBreakpointObserver();
    }

    ngAfterViewInit(): void {
        if (this.boundary) {
            this.afterBoundaryInit.emit(this.boundary);
        }
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    /**
     * 監控方向變化
     */
    setupBreakpointObserver() {
        if (this.orientationMode === 'landscape') {
            this.isLandscape = true;
            return;
        }

        if (this.orientationMode === 'portrait') {
            this.isLandscape = false;
            return;
        }

        this.breakpointObserver
            .observe('(orientation: landscape)')
            .pipe(takeUntil(this.destroy$))
            .subscribe(result => {
                this.isLandscape = result.matches;
            });
    }


}


export default BoundaryComponent;
