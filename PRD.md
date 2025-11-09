# Product Requirements Document (PRD)
## CanvasFlow - Visual Workflow Builder

**Version:** 1.0  
**Date:** November 8, 2025  
**Status:** Active Development

---

## 1. Executive Summary

### 1.1 Product Overview
CanvasFlow is a web-based visual workflow builder that enables users to create, manage, and visualize workflows through an intuitive drag-and-drop canvas interface. The application is designed for developers and teams who need to design complex workflows with conditional logic, form fields, and custom routing.

### 1.2 Product Vision
To provide the most intuitive and powerful visual workflow builder that simplifies the creation of complex business processes, form flows, and decision trees without requiring coding knowledge.

### 1.3 Target Users
- **Primary:** Developers building interactive form flows
- **Secondary:** Business analysts designing process workflows
- **Tertiary:** Product managers mapping user journeys

---

## 2. Product Architecture

### 2.1 Technology Stack
- **Frontend Framework:** Next.js 16.0.0 (React 19.2.0)
- **UI Library:** Radix UI components with custom styling
- **Flow Visualization:** @xyflow/react (React Flow)
- **Rich Text Editor:** Tiptap
- **Styling:** Tailwind CSS 4.1.9
- **Form Management:** React Hook Form with Zod validation
- **State Management:** React hooks and local storage
- **Auto-layout:** Dagre graph layout library
- **Analytics:** Vercel Analytics

### 2.2 Application Structure
```
Landing Page → Auth (Sign In/Sign Up) → Dashboard → Canvas Editor
                                                    ↓
                                          Preview/Publishing
```

---

## 3. Core Features

### 3.1 User Authentication & Management

#### 3.1.1 Sign Up
- **Description:** New users can create accounts with email, password, and name
- **Storage:** Local storage-based authentication (development mode)
- **Validation:** Email format validation, password requirements
- **Success Flow:** Auto-login → Redirect to Dashboard

#### 3.1.2 Sign In
- **Description:** Existing users authenticate with credentials
- **Validation:** Email/password matching
- **Error Handling:** Invalid credentials notification
- **Session Management:** Persistent login via localStorage

#### 3.1.3 Sign Out
- **Description:** Users can safely log out from dashboard
- **Action:** Clear session data, redirect to auth page

---

### 3.2 Flow Management (Dashboard)

#### 3.2.1 Flow List View
**Components:**
- Table view displaying all user flows
- Columns: Name, Nodes count, Edges count, Last Updated date
- Bulk selection with checkboxes
- Action menu per flow (Edit, Preview, Delete)

**Features:**
- **Search/Filter:** (Planned - not yet implemented)
- **Sorting:** By name, date, node count (Planned)
- **Pagination:** (Planned for large datasets)

#### 3.2.2 Flow Creation
- **Trigger:** "New Flow" button
- **Default Structure:** 
  - Start node (input type)
  - End node (output type)
  - Empty canvas ready for customization
- **Naming:** Default "Untitled" with ability to rename
- **Auto-save:** Changes saved automatically every 500ms

#### 3.2.3 Flow Operations
- **Edit:** Opens canvas editor
- **Delete:** Single or bulk deletion with confirmation dialog
- **Preview:** Modal preview of flow execution (implemented)
- **Duplicate:** (Planned - not implemented)
- **Export/Import:** (Planned - not implemented)

#### 3.2.4 SubFlows
- **Status:** Placeholder UI present
- **Purpose:** Reusable flow components
- **Implementation:** Future feature

---

### 3.3 Canvas Editor (Core Feature)

#### 3.3.1 Canvas Interface

**Main Components:**
1. **Header Bar**
   - Flow name (editable inline)
   - Save indicator (shows "Saving..." or "Saved")
   - Preview button
   - Back to Dashboard link

2. **Inspector Panel (Left Sidebar - 320px)**
   - Add Node button
   - Auto Layout button
   - Property panels (collapsible sections)

3. **Flow Canvas (Main Area)**
   - Drag-and-drop node positioning
   - Connection creation via handles
   - Zoom controls (100% indicator)
   - Mini-map navigation
   - Background grid

**Viewport Management:**
- Pan and zoom functionality
- Viewport state persistence (x, y, zoom)
- Auto-save viewport position after 1 second of inactivity

#### 3.3.2 Node Types

**1. Input Node (Start)**
- **Purpose:** Entry point of workflow
- **Visual:** Green ring border
- **Properties:** Label, background color
- **Connections:** Source only (bottom handle)
- **Default:** Created with every new flow

**2. Default Node (Process)**
- **Purpose:** Main workflow step with forms and logic
- **Visual:** Blue ring when selected, customizable background
- **Properties:** 
  - Label
  - Background color
  - Form fields (multiple types)
  - Conditional branching rules
  - Button customization
  - Confetti animation toggle
- **Connections:** Target (top) and Source (bottom) handles
- **Form Field Display:** Icons shown in node for each field type

**3. Output Node (End)**
- **Purpose:** Terminal point of workflow
- **Visual:** Red ring border
- **Properties:** Label, background color
- **Connections:** Target only (top handle)
- **Default:** Created with every new flow

#### 3.3.3 Node Properties (Inspector Panel)

**Basic Properties (Collapsible)**
- Node ID (read-only, auto-generated)
- Label (text input)
- Background color (color picker)
- Save/Discard buttons

**Form Fields (Collapsible)**
- **Field Types Supported:**
  1. **Text Input:** Single-line text
  2. **Email:** Email validation
  3. **Number:** Numeric input
  4. **Date:** Date picker
  5. **Textarea:** Multi-line text
  6. **Single Choice:** Radio buttons with custom options
  7. **Multiple Choice:** Checkboxes with custom options
  8. **Text Display:** Rich text content (read-only display with Tiptap)

- **Field Configuration:**
  - Label
  - Placeholder text
  - Required/Optional toggle
  - Options (for choice fields)
  - Rich text editing (for text-display)
  - Styling options (colors, fonts, alignment)

- **Field Management:**
  - Add multiple fields per node
  - Reorder fields
  - Delete fields
  - Edit field properties in-line

**Conditional Branching (Collapsible)**
- **Purpose:** Route users to different nodes based on form input
- **Operators:**
  - equals
  - not_equals
  - contains
  - greater_than
  - less_than
- **Configuration:**
  - Select field to evaluate
  - Choose operator
  - Enter comparison value
  - Select target node (where to route)
- **Multiple Conditions:** Support for complex branching logic

**Advanced Properties (Collapsible)**
- **Button Customization:**
  - Button label (default: "Next")
  - Text color (color picker + hex input)
  - Background color (color picker + hex input)
- **Animations:**
  - Show Confetti toggle (celebration effect)
- **Node Metadata:**
  - Position (x, y coordinates)
  - Dimensions (width, height - read-only)

#### 3.3.4 Edge (Connection) Management

**Edge Features:**
- Custom edge styling
- Delete edge functionality (via custom edge component)
- Automatic connection validation
- Conditional edge labeling (planned)

**Connection Rules:**
- Input nodes: Source only
- Output nodes: Target only
- Default nodes: Both source and target
- No duplicate connections
- Visual feedback during connection

#### 3.3.5 Auto Layout

**Purpose:** Automatically arrange nodes in organized structure

**Configuration:**
- **Directions:**
  - Top-to-Bottom (TB)
  - Left-to-Right (LR)
- **Algorithm:** Dagre graph layout
- **Features:**
  - Maintains hierarchical structure
  - Optimizes spacing
  - Preserves connections
  - One-click reorganization

**Use Cases:**
- Clean up messy layouts
- Standardize flow appearance
- Prepare for presentations

---

### 3.4 Form Field System

#### 3.4.1 Text Display Field (Rich Text)

**Tiptap Editor Integration:**
- **Extensions:**
  - Starter Kit (basic formatting)
  - Text Style
  - Font Family
  - Color
  - Text Align
  - Underline

**Styling Options:**
- Text color
- Background color (field-level)
- Canvas background color (container)
- Font size
- Font weight
- Font family
- Font style (normal/italic)
- Text decoration (none/underline)
- Text alignment (left/center/right/justify)
- Line height
- List styles (none/bullet/numbered)

**Editor Features:**
- WYSIWYG editing
- HTML storage
- Render as HTML in preview
- Full formatting toolbar

#### 3.4.2 Form Validation

**Client-Side Validation:**
- Required field checking
- Email format validation
- Number range validation (planned)
- Custom regex patterns (planned)

**Error Display:**
- Inline error messages
- Field highlighting (red border)
- Error text in red below field

---

### 3.5 Preview & Execution

#### 3.5.1 Preview Modal

**Features:**
- Modal overlay with flow preview
- Step-by-step form execution
- Navigation between nodes
- Form submission validation
- Conditional routing visualization

**Components:**
- Current node display with styling
- Form field rendering
- Navigation buttons (customized per node)
- Progress indicator
- Confetti animation on nodes with enabled flag

**Form Rendering:**
- All field types rendered appropriately
- Text display with HTML rendering
- Choice fields with proper options
- Validation on submission

**Flow Navigation:**
- Default: Next button proceeds to connected node
- Conditional: Routes based on form values
- End node: Shows completion state

---

## 4. Data Models

### 4.1 User
```typescript
interface User {
  id: string              // UUID
  email: string           // Unique
  name: string
  password: string        // Stored in localStorage (dev only)
}
```

### 4.2 Flow
```typescript
interface Flow {
  id: string              // UUID
  name: string
  userId: string          // Foreign key to User
  nodes: Node[]           // Array of flow nodes
  edges: Edge[]           // Array of connections
  viewport?: {            // Canvas view state
    x: number
    y: number
    zoom: number
  }
  createdAt: string       // ISO timestamp
  updatedAt: string       // ISO timestamp
}
```

### 4.3 Node Data
```typescript
interface NodeData {
  label: string
  formFields?: FormField[]
  isConditional?: boolean
  conditions?: NodeCondition[]
  showConfetti?: boolean
  description?: string
  buttonLabel?: string
  buttonTextColor?: string
  buttonBgColor?: string
  backgroundColor?: string
}
```

### 4.4 Form Field
```typescript
interface FormField {
  id: string
  type: FormFieldType
  label: string
  placeholder?: string
  required?: boolean
  options?: FormFieldOption[]    // For choice fields
  defaultValue?: string
  htmlContent?: string           // For text-display
  // Styling properties
  textColor?: string
  backgroundColor?: string
  fontSize?: string
  fontWeight?: string
  fontFamily?: string
  fontStyle?: "normal" | "italic"
  textDecoration?: "none" | "underline"
  textAlign?: "left" | "center" | "right" | "justify"
  lineHeight?: string
  listStyle?: "none" | "bullet" | "numbered"
  canvasBackgroundColor?: string
}
```

### 4.5 Node Condition
```typescript
interface NodeCondition {
  id: string
  fieldId: string          // Which field to evaluate
  operator: string         // Comparison operator
  value: string           // Comparison value
  targetNodeId?: string   // Destination node
}
```

---

## 5. User Flows

### 5.1 New User Onboarding
1. Land on marketing page
2. Click "Get Started" or "Sign In"
3. Choose "Sign Up" tab
4. Enter email, password, name
5. Submit → Auto-login
6. Redirect to Dashboard
7. See empty state with "Create Your First Flow"
8. Click create → Open canvas editor
9. Build first workflow

### 5.2 Creating a Workflow
1. Click "New Flow" from dashboard
2. Canvas opens with Start and End nodes
3. Click "Add Node" to create process nodes
4. Position nodes on canvas
5. Configure node properties in inspector:
   - Set label
   - Add form fields
   - Configure conditional logic
   - Customize styling
6. Connect nodes by dragging from source to target handles
7. Use Auto Layout to organize
8. Click Preview to test flow
9. Auto-save handles persistence

### 5.3 Form Flow Execution (Preview)
1. Open Preview modal
2. Start at first node (Input node)
3. Display node content
4. Render form fields if present
5. User fills out form
6. Click customized button (e.g., "Next", "Submit")
7. Validate required fields
8. Evaluate conditions (if any)
9. Route to next node based on:
   - Default connection (if no conditions)
   - Conditional match (if conditions met)
10. Show confetti animation (if enabled)
11. Repeat until Output node reached
12. Display completion state

---

## 6. UI/UX Specifications

### 6.1 Design System

**Colors:**
- Primary: Blue (`#3b82f6`)
- Success: Green (`#d4edda` background for Input nodes)
- Danger: Red (`#f8d7da` background for Output nodes)
- Muted backgrounds for canvas
- Customizable node backgrounds

**Typography:**
- Font: Geist & Geist Mono
- Headings: Bold, various sizes
- Body: Regular weight, readable sizing

**Spacing:**
- Consistent padding/margin scale
- Component spacing via Tailwind classes
- Inspector panel: 320px fixed width

**Components:**
- Radix UI primitives
- Custom styled with Tailwind
- Consistent hover/focus states
- Accessible form controls

### 6.2 Responsive Considerations
- Desktop-first design
- Fixed inspector panel width
- Responsive canvas area
- Mobile support (planned improvement)

### 6.3 Accessibility
- Keyboard navigation
- ARIA labels on interactive elements
- Color contrast compliance
- Focus indicators
- Screen reader support (partial)

---

## 7. Technical Requirements

### 7.1 Performance

**Optimization Targets:**
- Initial load: < 2s
- Auto-save debounce: 500ms
- Viewport save debounce: 1000ms
- Smooth 60fps canvas interactions

**Considerations:**
- Local storage limitations (~5MB)
- Large flow handling (100+ nodes)
- Memory management for complex flows

### 7.2 Browser Compatibility
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

### 7.3 Data Persistence

**Current Implementation:**
- localStorage for all data
- No server/database
- Client-side only

**Limitations:**
- Data not portable across devices
- No real-time collaboration
- Storage quota limits
- No backup/recovery

**Future Migration Path:**
- Backend API integration
- Database storage (PostgreSQL/MongoDB)
- Real-time sync
- Cloud backup

---

## 8. Security Considerations

### 8.1 Current State (Development)
- Plaintext password storage in localStorage
- No encryption
- Client-side only validation
- No rate limiting
- No session timeout

### 8.2 Production Requirements
- Secure password hashing (bcrypt/argon2)
- JWT-based authentication
- HTTPS only
- CSRF protection
- XSS prevention
- Input sanitization
- Session management
- OAuth integration (Google, GitHub)

---

## 9. Future Enhancements

### 9.1 Planned Features (High Priority)

**Collaboration:**
- Multi-user editing
- Real-time sync
- Comments/annotations
- Version history
- Share links

**Export/Import:**
- JSON export/import
- PDF export
- Image export (PNG/SVG)
- Template library

**Advanced Flow Features:**
- Subflow implementation (reusable components)
- Variables and data passing
- Webhooks and integrations
- API nodes
- Database connectors

**Enhanced Conditionals:**
- Complex boolean logic (AND/OR)
- Multiple condition sets
- JavaScript expressions
- Regular expression matching

**Form Enhancements:**
- File upload fields
- Signature fields
- Calculations/formulas
- Dependent dropdowns
- Field validation rules
- Conditional field visibility

### 9.2 Medium Priority

**UI Improvements:**
- Dark mode
- Custom themes
- Keyboard shortcuts
- Command palette
- Undo/Redo
- Node grouping
- Swimlanes

**Analytics:**
- Flow execution tracking
- User journey analytics
- Conversion metrics
- A/B testing support

**Templates:**
- Pre-built flow templates
- Industry-specific workflows
- Onboarding flows
- Survey templates

### 9.3 Low Priority

**Integrations:**
- Zapier integration
- Slack notifications
- Email service providers
- CRM connectors
- Calendar integrations

**Advanced Features:**
- AI-powered flow suggestions
- Natural language flow creation
- Auto-complete for conditions
- Smart layout recommendations

---

## 10. Success Metrics

### 10.1 User Engagement
- Daily Active Users (DAU)
- Weekly Active Users (WAU)
- Average flows per user
- Average session duration
- Return user rate

### 10.2 Feature Adoption
- % of users using conditional logic
- % of flows with form fields
- % of flows using auto-layout
- Preview usage rate

### 10.3 Quality Metrics
- Error rate
- Auto-save success rate
- Browser crash rate
- Load time metrics

### 10.4 Business Metrics
- User acquisition rate
- User retention (30/60/90 day)
- Feature request volume
- Support ticket volume

---

## 11. Risks & Mitigations

### 11.1 Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| localStorage data loss | High | Medium | Implement auto-export, cloud backup |
| Browser storage limits | High | High | Add warnings, pagination, cloud migration |
| Performance with large flows | Medium | High | Virtualization, lazy loading, optimization |
| Browser compatibility | Medium | Low | Progressive enhancement, polyfills |

### 11.2 Product Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Feature complexity overwhelms users | High | Medium | Better onboarding, tooltips, docs |
| Limited use cases | High | Low | User research, feature validation |
| Competition | Medium | High | Unique features, better UX, pricing |

---

## 12. Development Roadmap

### Phase 1: MVP ✅ COMPLETE
✅ User authentication
✅ Flow CRUD operations
✅ Canvas editor with nodes
✅ Form field builder
✅ Conditional logic
✅ Preview functionality
✅ Auto-layout
✅ Auto-save
✅ **Field reordering (drag & drop)** - Sprint 1
✅ **Condition validation** - Sprint 1
✅ **Dirty state tracking** - Sprint 1
✅ **Performance optimizations** - Sprint 1

### Phase 2: Enhancement (Current - Next 3 months)
- 🔄 Field search & filter
- 🔄 Resizable sidebar
- 🔄 Field templates
- 🔄 Enhanced empty states
- Backend API development
- Database integration
- User settings/preferences
- Export/Import functionality
- Advanced form validation
- Improved mobile support

### Phase 3: Collaboration (3-6 months)
- Multi-user support
- Real-time collaboration
- Comments & annotations
- Version control
- Sharing & permissions

### Phase 4: Advanced Features (6-12 months)
- Subflow implementation
- API integrations
- Webhook support
- Analytics dashboard
- Template marketplace

---

## 12.1 Recent Improvements (November 2025)

### Sprint 1: High Priority Features ✅ Complete

**1. Field Reordering with Drag & Drop**
- Implemented using @dnd-kit library
- Visual drag handles on all form fields
- Keyboard navigation support
- Touch-friendly for mobile
- Auto-save integration

**2. Condition Validation System**
- Real-time validation of conditions
- Checks for missing field references
- Validates target node existence
- Detects orphaned and dead-end nodes
- Visual error/warning alerts in inspector

**3. Dirty State Tracking**
- Custom `useFormDirty` hook
- Deep equality comparison
- Change count tracking
- Infrastructure for future UI indicators
- Proper save/discard handling

**4. Performance Optimizations**
- Component memoization
- Callback optimization
- Computed value memoization
- Debounced auto-save (500ms)
- Debounced viewport save (1s)

**Dependencies Added:**
- @dnd-kit/core: v6.3.1
- @dnd-kit/sortable: v10.0.0
- @dnd-kit/utilities: v3.2.2

**Impact:**
- Bundle size increase: +26kb gzipped
- Performance improvement: ~50% fewer re-renders
- User experience: Significantly enhanced field management

---

## 13. Dependencies

### 13.1 External Libraries
- **@xyflow/react:** Core flow visualization
- **Tiptap:** Rich text editing
- **Radix UI:** Component primitives
- **React Hook Form:** Form management
- **Zod:** Schema validation
- **Dagre:** Auto-layout algorithm
- **Tailwind CSS:** Styling framework

### 13.2 Development Tools
- **TypeScript:** Type safety
- **Next.js:** Framework
- **pnpm:** Package management
- **Vercel:** Hosting & analytics

---

## 14. Support & Documentation

### 14.1 User Documentation (Planned)
- Getting started guide
- Feature tutorials
- Video walkthroughs
- FAQ section
- Troubleshooting guide

### 14.2 Developer Documentation (Needed)
- Architecture overview
- Component API docs
- Contributing guidelines
- Deployment guide
- Testing strategy

---

## 15. Compliance & Legal

### 15.1 Privacy
- No data collection currently (localStorage only)
- Future: Privacy policy, GDPR compliance
- Cookie consent (when analytics added)

### 15.2 Terms of Service
- User agreement (to be drafted)
- Acceptable use policy
- Data retention policy

---

## 16. Appendices

### 16.1 Glossary
- **Flow:** A complete workflow diagram
- **Node:** A single step in a workflow
- **Edge:** A connection between nodes
- **Condition:** A rule for conditional routing
- **Form Field:** An input element in a node
- **Canvas:** The main editing surface
- **Inspector:** The properties panel

### 16.2 References
- React Flow Documentation
- Tiptap Documentation
- Radix UI Documentation
- Next.js Documentation

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Nov 8, 2025 | AI Assistant | Initial PRD based on codebase analysis |

---

**Document Owner:** Product Team  
**Last Updated:** November 8, 2025  
**Next Review:** December 8, 2025
