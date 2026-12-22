import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, Button, Card, Col, Form, Input, Layout, Result, Row } from 'antd';
import { LockOutlined, MailOutlined, TeamOutlined } from '@ant-design/icons';
import { api } from '../api.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);

  let firstMessage = null;
  if (location.state && location.state.notice) {
    firstMessage = location.state.notice;
  } else if (searchParams.get('verified') === 'ok') {
    firstMessage = { type: 'success', text: 'Your e-mail is confirmed.' };
  } else if (searchParams.get('verified') === 'invalid') {
    firstMessage = { type: 'error', text: 'This confirmation link is invalid or was already used.' };
  }
  const [notice, setNotice] = useState(firstMessage);

  async function handleLogin(values) {
    setLoading(true);
    try {
      await api('/api/login', 'POST', values);
      navigate('/', { replace: true });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
    setLoading(false);
  }

  return (
    <Layout>
      <Layout.Content style={{ minHeight: '100vh' }}>
        <Row justify="center">
          <Col xs={22} sm={16} md={12} lg={8} xl={6}>
            <Result icon={<TeamOutlined />} title="User Management" subTitle="Start your journey" />
            <Card title="Sign in">
              {notice && <Alert type={notice.type} title={notice.text} showIcon style={{ marginBottom: 16 }} />}

              <Form layout="vertical" onFinish={handleLogin} requiredMark={false}>
                <Form.Item
                  label="E-mail"
                  name="email"
                  rules={[
                    { required: true, message: 'Enter your e-mail.' },
                    { type: 'email', message: 'Enter a valid e-mail address.' },
                  ]}
                >
                  <Input prefix={<MailOutlined />} placeholder="name@example.com" autoComplete="email" autoFocus />
                </Form.Item>
                <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Enter a password.' }]}>
                  <Input.Password prefix={<LockOutlined />} placeholder="Password" autoComplete="current-password" />
                </Form.Item>
                <Button type="primary" htmlType="submit" block loading={loading}>
                  Sign in
                </Button>
              </Form>

              <p style={{ marginTop: 16, marginBottom: 0 }}>
                Don't have an account? <Link to="/register">Sign up</Link>
              </p>
            </Card>
          </Col>
        </Row>
      </Layout.Content>
    </Layout>
  );
}
