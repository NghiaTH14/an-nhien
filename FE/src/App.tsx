import React from 'react';
import { ConfigProvider, App as AntdApp } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { RouterProvider } from 'react-router-dom';
import { router } from './routes';
import { anNhienTheme } from './theme/themeConfig';
import { ClinicProvider } from './context/ClinicContext';

import 'dayjs/locale/vi';
import dayjs from 'dayjs';

dayjs.locale('vi');

export const App: React.FC = () => {
  return (
    <ConfigProvider locale={viVN} theme={anNhienTheme}>
      <AntdApp>
        <ClinicProvider>
          <RouterProvider router={router} />
        </ClinicProvider>
      </AntdApp>
    </ConfigProvider>
  );
};

export default App;
