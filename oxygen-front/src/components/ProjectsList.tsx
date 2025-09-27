import React, { useState } from 'react';
import { Leaf, TrendingUp, DollarSign, Activity, ExternalLink, Coins } from 'lucide-react';
import { useGetAllProjects, useGetProject } from '../hooks/useContracts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import Button from './ui/Button';
import { POLYGON_CONFIG } from '../config/contracts';

const ProjectsList: React.FC = () => {
  const { projects, isLoading, isError } = useGetAllProjects();
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  // Debug logging
  console.log('🔍 ProjectsList Debug:', {
    projects,
    isLoading,
    isError,
    projectsLength: projects?.length,
    projectsType: typeof projects
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-red-600">Error loading projects. Please try again.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
        <Card>
          <CardContent className="text-center py-8">
            <Leaf className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600 mb-2">No projects available yet</p>
            <p className="text-sm text-gray-500">
              Projects will appear here once they are created by the administrators
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Carbon Credit Projects</h2>
        <p className="text-gray-600">
          Explore available carbon credit projects and their associated tokens
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((projectName) => (
          <ProjectCard 
            key={projectName} 
            projectName={projectName}
            onSelect={() => setSelectedProject(projectName)}
            isSelected={selectedProject === projectName}
          />
        ))}
      </div>

      {selectedProject && (
        <ProjectDetails 
          projectName={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </div>
  );
};

interface ProjectCardProps {
  projectName: string;
  onSelect: () => void;
  isSelected: boolean;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ projectName, onSelect, isSelected }) => {
  const { project, isLoading, isError } = useGetProject(projectName);

  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError || !project) {
    return (
      <Card className="border-red-200">
        <CardContent className="text-center py-8">
          <p className="text-red-600 text-sm">Error loading project</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div 
      className={`card cursor-pointer transition-all hover:shadow-lg ${
        isSelected ? 'ring-2 ring-primary-500' : ''
      } ${!project.active ? 'opacity-60' : ''}`}
      onClick={onSelect}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{project.name}</CardTitle>
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            project.active 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-600'
          }`}>
            {project.active ? 'Active' : 'Inactive'}
          </div>
        </div>
        <CardDescription>
          Carbon credit generation project
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Total Land OM:</span>
            <span className="font-medium">{parseFloat(project.totalLandOM).toLocaleString()} OM</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Generation Rate:</span>
            <span className="font-medium">{project.generateRate} OC/OM/time</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">OM Price:</span>
            <span className="font-medium">${parseFloat(project.omPrice).toLocaleString()} USDT</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Stake Rate:</span>
            <span className="font-medium">{project.stakeRate} OC/OM/time</span>
          </div>
        </div>
      </CardContent>
    </div>
  );
};

interface ProjectDetailsProps {
  projectName: string;
  onClose: () => void;
}

const ProjectDetails: React.FC<ProjectDetailsProps> = ({ projectName, onClose }) => {
  const { project, isLoading } = useGetProject(projectName);

  if (isLoading || !project) {
    return null;
  }

  const openInPolygonScan = (address: string) => {
    window.open(`${POLYGON_CONFIG.explorerUrl}/address/${address}`, '_blank');
  };

  return (
    <Card className="border-primary-200 bg-primary-50/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl">{project.name} - Details</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ×
          </Button>
        </div>
        <CardDescription>
          Complete project information and contract addresses
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Project Statistics */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Project Statistics
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`font-medium ${project.active ? 'text-green-600' : 'text-gray-600'}`}>
                  {project.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Land OM:</span>
                <span className="font-medium">{parseFloat(project.totalLandOM).toLocaleString()} OM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Generation Rate:</span>
                <span className="font-medium">{project.generateRate} OC per OM per time unit</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Staking Rate:</span>
                <span className="font-medium">{project.stakeRate} OC per OM per time unit</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">OM Price:</span>
                <span className="font-medium">${parseFloat(project.omPrice).toLocaleString()} USDT</span>
              </div>
            </div>
          </div>

          {/* Contract Addresses */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center">
              <ExternalLink className="h-5 w-5 mr-2" />
              Contract Addresses
            </h3>
            <div className="space-y-3">
              {[
                { label: 'OM Token', address: project.omToken },
                { label: 'Staking Contract', address: project.stakeContract },
                { label: 'OC Generator', address: project.generateOC },
                { label: 'OM Sale Contract', address: project.sellOM },
              ].map((contract) => (
                <div key={contract.label} className="space-y-1">
                  <span className="text-sm text-gray-600">{contract.label}:</span>
                  <div className="flex items-center space-x-2">
                    <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono flex-1">
                      {contract.address}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openInPolygonScan(contract.address)}
                      className="px-2"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">
              <Coins className="h-4 w-4 mr-2" />
              Buy OM Tokens
            </Button>
            <Button variant="outline">
              <TrendingUp className="h-4 w-4 mr-2" />
              Stake Tokens
            </Button>
            <Button variant="ghost">
              <DollarSign className="h-4 w-4 mr-2" />
              View Market
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProjectsList;
