import React, { useState } from 'react';
import { Leaf, TrendingUp, DollarSign, Activity, ExternalLink, Coins, Wifi, WifiOff } from 'lucide-react';
import { useGetAllProjects, useGetProject } from '../hooks/useContracts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import Button from './ui/Button';
import { POLYGON_CONFIG } from '../config/contracts';
import { useAccount, useChainId } from 'wagmi';

const ProjectsList: React.FC = () => {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { projects, isLoading, isError, refetch } = useGetAllProjects();
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  const isOnCorrectNetwork = chainId === 80002; // Amoy testnet

  // Debug logging
  console.log(' ProjectsList Debug:', {
    projects,
    isLoading,
    isError,
    projectsLength: projects?.length,
    projectsType: typeof projects,
    isConnected,
    chainId,
    isOnCorrectNetwork
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-900">Projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-slate-200 w-3/4"></div>
                <div className="h-3 bg-slate-200 w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-3 bg-slate-200"></div>
                  <div className="h-3 bg-slate-200 w-2/3"></div>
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
        <h2 className="text-2xl font-semibold text-slate-900">Projects</h2>
        <Card>
          <CardContent className="text-center py-8">
            <div className="flex items-center justify-center mb-4">
              <WifiOff className="h-8 w-8 text-red-500 mr-2" />
              <span className="text-red-600 font-medium">Connection Error</span>
            </div>
            <p className="text-slate-600 mb-4">
              Unable to load projects. This could be due to:
            </p>
            <ul className="text-sm text-slate-500 mb-4 text-left list-disc list-inside">
              <li>Contracts not deployed on current network</li>
              <li>Network connection issues</li>
              <li>Incorrect contract addresses</li>
              {!isOnCorrectNetwork && <li>Wrong network - please connect to Amoy testnet</li>}
            </ul>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => refetch()}
            >
              Retry Connection
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-900">Projects</h2>
        <Card>
          <CardContent className="text-center py-8">
            <Leaf className="h-12 w-12 mx-auto mb-4 text-slate-400" />
            <p className="text-slate-600 mb-2">No projects available yet</p>
            <p className="text-sm text-slate-500 mb-4">
              Projects will appear here once they are created by the administrators. Make sure you are connected to the correct network (Amoy testnet).
            </p>
            <Button
              variant="outline"
              onClick={() => refetch()}
              loading={isLoading}
            >
              Refresh Projects
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900 mb-2">Projects</h2>
        <p className="text-slate-600">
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
          <div className="h-4 bg-slate-200 w-3/4"></div>
          <div className="h-3 bg-slate-200 w-1/2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="h-3 bg-slate-200"></div>
            <div className="h-3 bg-slate-200 w-2/3"></div>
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
      className={`bg-white cursor-pointer transition-all duration-200 hover:shadow-md ${
        isSelected ? 'ring-2 ring-slate-900' : 'border border-slate-200'
      } ${!project.active ? 'opacity-60' : ''}`}
      onClick={onSelect}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg text-slate-900">{project.name}</CardTitle>
          <div className={`px-2.5 py-1 text-xs font-semibold ${
            project.active
              ? 'bg-green-100 text-green-800'
              : 'bg-slate-100 text-slate-600'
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
            <span className="text-slate-600">Total Land OM:</span>
            <span className="font-medium text-slate-900">{parseFloat(project.totalLandOM).toLocaleString()} OM</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Generation Rate:</span>
            <span className="font-medium text-slate-900">{project.generateRate} OC/OM/time</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">OM Price:</span>
            <span className="font-medium text-slate-900">${parseFloat(project.omPrice).toLocaleString()} USDT</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Stake Rate:</span>
            <span className="font-medium text-slate-900">{project.stakeRate} OC/OM/time</span>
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
    <Card className="mt-6 border-emerald-200 bg-emerald-50/30">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl font-bold text-gray-800">{project.name} - Details</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose} className="text-gray-500 hover:text-gray-800">
            &times;
          </Button>
        </div>
        <CardDescription>
          Complete project information and contract addresses
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Project Statistics */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center text-gray-700">
              <Activity className="h-5 w-5 mr-3 text-emerald-500" />
              Project Statistics
            </h3>
            <div className="space-y-3 bg-white/60 p-4 rounded-lg border border-gray-200">
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`font-medium px-2 py-0.5 rounded-full text-xs ${project.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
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
            <h3 className="font-semibold text-lg flex items-center text-gray-700">
              <ExternalLink className="h-5 w-5 mr-3 text-emerald-500" />
              Contract Addresses
            </h3>
            <div className="space-y-3 bg-white/60 p-4 rounded-lg border border-gray-200">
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
        <div className="mt-8 pt-6 border-t border-emerald-200">
          <div className="flex flex-wrap gap-4">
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
