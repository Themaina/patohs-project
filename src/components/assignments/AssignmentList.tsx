'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/services/api';
import { ListGroup, Spinner, Alert, Badge, Button } from 'react-bootstrap';
import SubmissionForm from './SubmissionForm';

interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  instructor: {
    name: string;
  };
}

interface Submission {
  id: string;
  assignmentId: string;
  status: 'SUBMITTED' | 'GRADED';
  marks: number | null;
  feedback: string | null;
}

export default function AssignmentList() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [assignmentsRes, submissionsRes] = await Promise.all([
        api.get(`/assignments?page=${page}&pageSize=10`),
        api.get('/submissions/me?page=1&pageSize=100'),
      ]);
      const a = assignmentsRes.data?.items ?? assignmentsRes.data ?? [];
      const s = submissionsRes.data?.items ?? submissionsRes.data ?? [];
      setAssignments(a);
      setSubmissions(s);
      setTotalPages(assignmentsRes.data?.totalPages ?? 1);
    } catch (err) {
      console.error('Failed to load data:', err);
      setError('Failed to load assignments or submissions.');
    }
    setLoading(false);
  }, [page]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  if (loading) {
    return <Spinner animation="border" />;
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  const getSubmissionStatus = (assignmentId: string) => {
    return submissions.find((sub) => sub.assignmentId === assignmentId);
  };

  return (
    <div>
      <h2>Assignments</h2>
      {assignments.length === 0 ? (
        <p>No assignments available at the moment.</p>
      ) : (
        <ListGroup variant="flush">
          {assignments.map((assignment) => {
            const submission = getSubmissionStatus(assignment.id);
            return (
              <ListGroup.Item key={assignment.id} className="mb-3 p-3 border rounded">
                <div className="d-flex w-100 justify-content-between">
                  <h5 className="mb-1">{assignment.title}</h5>
                  <small>Due: {new Date(assignment.dueDate).toLocaleDateString()}</small>
                </div>
                <p className="mb-1 text-muted">Instructor: {assignment.instructor.name}</p>
                <p>{assignment.description}</p>
                
                {submission ? (
                  <div>
                    <Alert variant={submission.status === 'GRADED' ? 'success' : 'info'}>
                      <p className="fw-bold">Status: <Badge bg={submission.status === 'GRADED' ? 'success' : 'primary'}>{submission.status}</Badge></p>
                      {submission.status === 'GRADED' && (
                        <>
                          <hr />
                          <p><strong>Marks:</strong> {submission.marks ?? 'Not graded'} / 100</p>
                          <p><strong>Feedback:</strong> {submission.feedback || 'No feedback provided.'}</p>
                        </>
                      )}
                    </Alert>
                  </div>
                ) : (
                  <SubmissionForm assignmentId={assignment.id} onSubmissionSuccess={fetchData} />
                )}
              </ListGroup.Item>
            );
          })}
        </ListGroup>
      )}
      {/* Simple pager */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <Button
            variant="outline-secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </Button>
          <span className="small">Page {page} of {totalPages}</span>
          <Button
            variant="outline-secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
