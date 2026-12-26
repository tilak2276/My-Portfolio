import React, { Component } from "react";
import styled from "styled-components";

const FallbackWrap = styled.div`
  width: 100%;
  height: 100%;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.5;
  color: ${({ theme }) => theme.text_muted};
  background: ${({ theme }) => theme.card_light};
  border-radius: 12px;
`;

const FallbackTitle = styled.span`
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  color: ${({ theme }) => theme.text_secondary};
`;

class CanvasBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }
      return (
        <FallbackWrap role="status">
          <FallbackTitle>
            {this.props.title || "3D view unavailable"}
          </FallbackTitle>
          <span>
            {this.props.message ||
              "WebGL could not initialize in this browser"}
          </span>
        </FallbackWrap>
      );
    }
    return this.props.children;
  }
}

export default CanvasBoundary;
