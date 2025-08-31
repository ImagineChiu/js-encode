import {createBrowserRouter} from 'react-router';

import Home from '@/views/Home';

const routes = createBrowserRouter([
    {
        path: '',
        children: [
            {index: true, Component: Home},
        ],
    },

]);


export default routes;
