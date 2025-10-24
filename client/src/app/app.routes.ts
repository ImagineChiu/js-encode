import {Routes} from '@angular/router';
import {TestImgComponent} from '@pages/home/home.component';
import {NotFoundComponent} from '@pages/not-found/not-found.component';

export const routes: Routes = [
    {path: '', component: TestImgComponent},

    {
        path: '**',
        component: NotFoundComponent,
    },
];
