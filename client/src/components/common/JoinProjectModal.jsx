import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { projectService } from '../../services/api';
import Modal from './Modal';
import Button from './Button';
import Input from './Input';

export default function JoinProjectModal({ isOpen, onClose, onSuccess }) {
  const [projectCode, setProjectCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = async (e) => {
    e.preventDefault();
    
    if (!projectCode.trim()) {
      toast.error('Please enter a project code');
      return;
    }

    setLoading(true);
    try {
      const response = await projectService.joinByCode(projectCode.trim().toUpperCase());
      toast.success(response.data.message || 'Successfully joined project!');
      setProjectCode('');
      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to join project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Join Project">
      <form onSubmit={handleJoin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Project Code
          </label>
          <Input
            type="text"
            placeholder="Enter 6-character project code"
            value={projectCode}
            onChange={(e) => setProjectCode(e.target.value.toUpperCase())}
            maxLength={6}
            disabled={loading}
          />
          <p className="text-xs text-gray-500 mt-1">
            Ask your project manager for the project code
          </p>
        </div>

        <div className="flex gap-3 justify-end pt-4">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
          >
            {loading ? 'Joining...' : 'Join Project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
