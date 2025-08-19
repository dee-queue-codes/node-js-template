// Permission DTOs; your entity uses a unique "name" field for lookup.
export type PermissionReadDto = {
    name: string;
    description?: string;
    resource?: string;
    action?: string;
  };
  
  export type PermissionCreateDto = {
    name: string;
    description?: string;
    resource?: string;
    action?: string;
  };
  
  export type PermissionUpdateDto = Partial<PermissionCreateDto>;
  