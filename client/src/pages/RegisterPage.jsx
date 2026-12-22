import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Col, Form, Input, Layout, Result, Row } from 'antd';
import { LockOutlined, MailOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';
import { api } from '../api.js';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleRegister(values) {
    setLoading(true);
    setError('');
    try {
      const data = await api('/api/register', 'POST', values);
      navigate('/login', { replace: true, state: { notice: { type: 'success', text: data.message } } });
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <Layout>
      <Layout.Content style={{ minHeight: '100vh' }}>
        <Row justify="center">
          <Col xs={22} sm={16} md={12} lg={8} xl={6}>
            <Result icon={<TeamOutlined />} title="User Management" subTitle="Create an account" />
            <Card title="Sign up">
              {error && <Alert type="error" title={error} showIcon style={{ marginBottom: 16 }} />}

              <Form layout="vertical" onFinish={handleRegister} requiredMark={false}>
                <Form.Item
                  label="Name"
                  name="name"
                  rules={[{ required: true, whitespace: true, message: 'Enter your name.' }]}
                >
                  <Input prefix={<UserOutlined />} placeholder="Your name" autoComplete="name" autoFocus />
                </Form.Item>
                <Form.Item
                  label="E-mail"
                  name="email"
                  rules={[
                    { required: true, message: 'Enter your e-mail.' },
                    { type: 'email', message: 'Enter a valid e-mail address.' },
                  ]}
                >
                  <Input prefix={<MailOutlined />} placeholder="name@example.com" autoComplete="email" />
                </Form.Item>
                <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Enter a password.' }]}>
                  <Input.Password prefix={<LockOutlined />} placeholder="Password" autoComplete="new-password" />
                </Form.Item>
                <Button type="primary" htmlType="submit" block loading={loading}>
                  Sign up
                </Button>
              </Form>

              <p style={{ marginTop: 16, marginBottom: 0 }}>
                Already have an account? <Link to="/login">Sign in</Link>
              </p>
            </Card>
          </Col>
        </Row>
      </Layout.Content>
    </Layout>
  );
}
