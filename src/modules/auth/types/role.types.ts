// Role DTOs reflect your Role entity with name as PK.
export type RoleReadDto = {
    name: string;
    description?: string;
    permissions?: string[]; // permission names
  };
  
  export type RoleCreateDto = {
    name: string;
    description?: string;
    permissions?: string[];
  };
  
  export type RoleUpdateDto = {
    description?: string;
    permissions?: string[];
  };
  
  export type AssignPermissionsDto = {
    roleName: string;
    permissions: string[]; // permission names to attach/detach
  };
  