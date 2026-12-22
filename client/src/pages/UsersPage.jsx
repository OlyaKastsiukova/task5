import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { App, Button, Card, Layout, Space, Table, Tooltip, Typography } from 'antd';
import {
  DeleteOutlined,
  LockOutlined,
  LogoutOutlined,
  TeamOutlined,
  UnlockOutlined,
  UserDeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { api } from '../api.js';

dayjs.extend(relativeTime);

export default function UsersPage() {
  const navigate = useNavigate();
  const { message } = App.useApp();

  const [me, setMe] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  function goToLogin(type, text) {
    navigate('/login', { replace: true, state: { notice: { type: type, text: text } } });
  }

  function showError(err) {
    if (err.status === 401) {
      goToLogin('warning', err.message);
    } else {
      message.error(err.message);
    }
  }

  async function loadUsers() {
    setLoading(true);
    try {
      const meData = await api('/api/me');
      const usersData = await api('/api/users');
      setMe(meData.user);
      setUsers(usersData.users);
    } catch (err) {
      showError(err);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function doAction(url) {
    setLoading(true);
    try {
      const data = await api(url, 'POST', { ids: selectedIds });
      message.success(data.message);
      setSelectedIds([]);
      await loadUsers();
    } catch (err) {
      showError(err);
      setLoading(false);
    }
  }

  async function logout() {
    try {
      await api('/api/logout', 'POST');
    } catch (err) {
    }
    goToLogin('success', 'You have signed out.');
  }

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (name, user) => (
        <Typography.Text delete={user.status === 'blocked'} type={user.status === 'blocked' ? 'secondary' : undefined}>
          {name}
        </Typography.Text>
      ),
    },
    {
      title: 'E-mail',
      dataIndex: 'email',
      sorter: (a, b) => a.email.localeCompare(b.email),
      render: (email, user) => (
        <Typography.Text type={user.status === 'blocked' ? 'secondary' : undefined}>{email}</Typography.Text>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      sorter: (a, b) => a.status.localeCompare(b.status),
      render: (status) => {
        if (status === 'active') return 'Active';
        if (status === 'blocked') return <Typography.Text type="secondary">Blocked</Typography.Text>;
        return 'Unverified';
      },
    },
    {
      title: 'Last seen',
      dataIndex: 'lastLoginAt',
      defaultSortOrder: 'descend',
      sortDirections: ['descend', 'ascend', 'descend'],
      sorter: (a, b) => {
        const timeA = a.lastLoginAt ? new Date(a.lastLoginAt).getTime() : 0;
        const timeB = b.lastLoginAt ? new Date(b.lastLoginAt).getTime() : 0;
        return timeA - timeB;
      },
      render: (date) => {
        if (!date) {
          return <Typography.Text type="secondary">Never</Typography.Text>;
        }
        return (
          <Tooltip title={dayjs(date).format('MMMM D, YYYY HH:mm:ss')}>
            <span>{dayjs(date).fromNow()}</span>
          </Tooltip>
        );
      },
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: 'white', fontSize: 18 }}>
          <TeamOutlined /> User Management
        </span>
        <Button icon={<LogoutOutlined />} onClick={logout}>
          Log out
        </Button>
      </Layout.Header>

      <Layout.Content style={{ padding: 24 }}>
        <Card title="Users" extra={me && <span>Signed in as <b>{me.name}</b></span>}>
          <Space wrap style={{ marginBottom: 16 }}>
            <Tooltip title="Block selected users">
              <Button icon={<LockOutlined />} disabled={selectedIds.length === 0} onClick={() => doAction('/api/users/block')}>
                Block
              </Button>
            </Tooltip>
            <Tooltip title="Unblock selected users">
              <Button icon={<UnlockOutlined />} disabled={selectedIds.length === 0} onClick={() => doAction('/api/users/unblock')} />
            </Tooltip>
            <Tooltip title="Delete selected users">
              <Button danger icon={<DeleteOutlined />} disabled={selectedIds.length === 0} onClick={() => doAction('/api/users/delete')} />
            </Tooltip>
            <Tooltip title="Delete all unverified users">
              <Button danger icon={<UserDeleteOutlined />} onClick={() => doAction('/api/users/delete-unverified')} />
            </Tooltip>
          </Space>

          <Table
            rowKey="id"
            columns={columns}
            dataSource={users}
            loading={loading}
            pagination={false}
            scroll={{ x: 'max-content' }}
            rowSelection={{
              selectedRowKeys: selectedIds,
              onChange: (keys) => setSelectedIds(keys),
            }}
            locale={{ emptyText: 'No users.' }}
          />
        </Card>
      </Layout.Content>
    </Layout>
  );
}
