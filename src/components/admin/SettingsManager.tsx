"use client";

import React, { useEffect, useState } from 'react';
import { Card, Button, Form, Row, Col, Alert, Image } from 'react-bootstrap';
import { FaSave, FaUpload, FaDatabase } from 'react-icons/fa';
import api from '@/services/api';

interface AppSetting {
  id: string;
  name: string;
  logoUrl?: string | null;
  themePrimaryColor?: string | null;
  footerText?: string | null;
  createdAt: string;
  updatedAt: string;
}

const SettingsManager: React.FC = () => {
  const [settings, setSettings] = useState<AppSetting | null>(null);
  const [name, setName] = useState('');
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [themePrimaryColor, setThemePrimaryColor] = useState<string>('');
  const [footerText, setFooterText] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await api.get('/settings');
      setSettings(res.data);
      setName(res.data?.name || '');
      setLogoPreview(res.data?.logoUrl || null);
      setThemePrimaryColor(res.data?.themePrimaryColor || '');
      setFooterText(res.data?.footerText || '');
    } catch (e) {
      setError('Failed to load settings');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      await api.put('/settings', { name, themePrimaryColor, footerText });
      setSuccess('Settings updated');
      await load();
    } catch (e) {
      setError('Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  const onSelectLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    const f = e.target.files[0];
    setLogoFile(f);
    const url = URL.createObjectURL(f);
    setLogoPreview(url);
  };

  const onUploadLogo = async () => {
    if (!logoFile) {
      setError('Please choose a logo image first');
      return;
    }
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('logo', logoFile);
      await api.post('/settings/logo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess('Logo updated');
      setLogoFile(null);
      await load();
    } catch (e) {
      setError('Failed to upload logo');
    } finally {
      setLoading(false);
    }
  };

  const onSeedSample = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await api.post('/seed/sample');
      setSuccess(`Seeded sample data. Assignments created: ${res.data.assignmentsCreated}`);
    } catch (e) {
      setError('Failed to seed sample data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-4">
      <Card.Header>
        <strong>Application Settings</strong>
      </Card.Header>
      <Card.Body>
        {error && (
          <Alert variant="danger" onClose={() => setError(null)} dismissible>
            {error}
          </Alert>
        )}
        {success && (
          <Alert variant="success" onClose={() => setSuccess(null)} dismissible>
            {success}
          </Alert>
        )}

        <Form onSubmit={onSaveName} className="mb-4">
          <Form.Group as={Row} className="align-items-center">
            <Form.Label column sm={3}>
              Software Name
            </Form.Label>
            <Col sm={6}>
              <Form.Control
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Enter software name"
              />
            </Col>
            <Col sm={3} className="text-sm-end mt-3 mt-sm-0">
              <Button type="submit" variant="primary" disabled={loading}>
                <FaSave className="me-2" /> Save
              </Button>
            </Col>
          </Form.Group>
        </Form>

        <Form onSubmit={onSaveName} className="mb-4">
          <Row className="g-3 align-items-center">
            <Col sm={3}>
              <div className="fw-semibold">Theme Primary Color</div>
              <div className="text-muted small">Hex value (e.g., #0d6efd)</div>
            </Col>
            <Col sm={6}>
              <Form.Control
                type="text"
                value={themePrimaryColor}
                onChange={(e) => setThemePrimaryColor(e.target.value)}
                placeholder="#0d6efd"
              />
            </Col>
          </Row>
          <Row className="g-3 align-items-center mt-2">
            <Col sm={3}>
              <div className="fw-semibold">Footer Text</div>
            </Col>
            <Col sm={6}>
              <Form.Control
                as="textarea"
                rows={2}
                value={footerText}
                onChange={(e) => setFooterText(e.target.value)}
                placeholder="Enter footer text"
              />
            </Col>
            <Col sm={3} className="text-sm-end">
              <Button type="submit" variant="primary" disabled={loading}>
                <FaSave className="me-2" /> Save Theme & Footer
              </Button>
            </Col>
          </Row>
        </Form>

        <div className="mb-4">
          <Row className="align-items-center">
            <Col sm={3}>
              <div className="mb-2 fw-semibold">Logo</div>
              <div className="text-muted small">PNG/JPG/SVG up to 5MB</div>
            </Col>
            <Col sm={6} className="mb-3 mb-sm-0">
              <div className="d-flex align-items-center gap-3">
                {logoPreview ? (
                  <Image src={logoPreview} alt="Logo preview" height={48} style={{ objectFit: 'contain' }} />
                ) : (
                  <div className="text-muted">No logo</div>
                )}
                <Form.Control type="file" accept="image/*" onChange={onSelectLogo} />
              </div>
            </Col>
            <Col sm={3} className="text-sm-end">
              <Button variant="secondary" onClick={onUploadLogo} disabled={loading || !logoFile}>
                <FaUpload className="me-2" /> Upload
              </Button>
            </Col>
          </Row>
        </div>

        <div className="border-top pt-3">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <div className="fw-semibold">Sample Data</div>
              <div className="text-muted small">Create User A and Computer Science assignments</div>
            </div>
            <Button variant="outline-primary" onClick={onSeedSample} disabled={loading}>
              <FaDatabase className="me-2" /> Seed Sample Data
            </Button>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default SettingsManager;
