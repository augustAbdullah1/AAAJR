import React from 'react';
import { AppSearchBar, AppSearchBarProps } from '../AppSearchBar';

export interface M3SearchBarProps extends Omit<AppSearchBarProps, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  trailing?: React.ReactNode;
  className?: string;
  onClear?: () => void;
  themeStyle?: string;
}

export const M3SearchBar: React.FC<M3SearchBarProps> = (props) => {
  return <AppSearchBar {...props} size={props.size || 'md'} />;
};

export default M3SearchBar;
