// App Logic & Pipeline Data

// Helper: Deep copy utility
const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

// 1. Pipeline Stage Definitions
const STAGES = {
  INTENT: 'intent',
  DESIGN: 'design',
  SCHEMA: 'schema',
  VALIDATION: 'validation',
  REPAIR: 'repair',
  MANIFEST: 'manifest'
};

// 2. Predefined Prompt Scenario Data
const PRESETS = {
  'crm_payments': {
    id: 'crm_payments',
    label: 'CRM + Payments (RBAC)',
    description: 'Generates a full customer relation portal with role-based access control, Stripe payment gates, and analytics dashboards.',
    prompt: 'Build a CRM with login, contacts, dashboard, role-based access, and premium plan with payments. Admins can see analytics.',
    complexity: 'High',
    autoModel: 'Sonnet 3.5',
    stages: {
      [STAGES.INTENT]: {
        logs: [
          'Parsing natural language input...',
          'Extracted core application type: B2B CRM Platform.',
          'Detected capabilities: User Authentication, Contact Management, Payment Billing, Admin Role, Reporting Dashboard.',
          'Detected integrations: Stripe API for credit card payments.',
          'Identified user roles: [User, Admin, PremiumCustomer].',
          'Complexity assessment: High (Score: 82/100).'
        ],
        data: {
          app_type: 'B2B CRM Platform',
          complexity_score: 82,
          roles: ['Admin', 'User', 'PremiumCustomer'],
          features: [
            'User Authentication (JWT)',
            'Stripe Payment Gateway Integration',
            'Contact/Lead Management CRUD',
            'Interactive Dashboard Metrics',
            'Admin Analytics Access Control'
          ],
          integrations: ['stripe_billing_v3'],
          ambiguities: [
            'Do Users have read/write access to contacts, or read-only?'
          ],
          assumptions: [
            'Contacts are shared at the workspace level, but managed via RBAC controls.',
            'Analytics dashboard uses aggregated daily counts of contacts created.'
          ]
        }
      },
      [STAGES.DESIGN]: {
        logs: [
          'Compiling intent architecture...',
          'Resolving entities: Workspace, User, Contact, Subscription.',
          'Defining navigation paths: Dashboard (/dashboard), Contacts (/contacts), Billing (/billing), Analytics (/admin/analytics).',
          'Enforcing authorization constraints: Gating /admin/analytics for Admin role, Gating select fields for Premium users.'
        ],
        data: {
          entities: [
            { name: 'User', relations: { workspace: 'belongs_to', subscription: 'has_one' } },
            { name: 'Contact', relations: { workspace: 'belongs_to', creator: 'belongs_to' } },
            { name: 'Workspace', relations: { users: 'has_many', contacts: 'has_many' } },
            { name: 'Subscription', relations: { user: 'belongs_to' } }
          ],
          user_flows: [
            { step: 1, action: 'User authenticates via Login page', redirect: '/dashboard' },
            { step: 2, action: 'User creates new lead contact on Contacts page', writes_to: 'Contact' },
            { step: 3, action: 'User upgrades account via Billing page', triggers: 'stripe_session' },
            { step: 4, action: 'Admin accesses Analytics page', allowed_roles: ['Admin'] }
          ],
          auth_model: {
            roles: {
              Admin: { permissions: ['read_all', 'write_all', 'view_analytics'] },
              User: { permissions: ['read_contacts', 'write_contacts'] },
              PremiumCustomer: { permissions: ['read_contacts', 'write_contacts', 'premium_reporting'] }
            }
          }
        }
      },
      [STAGES.SCHEMA]: {
        logs: [
          'Generating cross-layer schemas...',
          'Constraining schema bindings: UI Binds To -> API Routes, API Routes -> Database columns.',
          'Checking schema compliance...'
        ],
        data: {
          ui: {
            theme: 'dark-cyber',
            rootPage: '/dashboard',
            pages: [
              { path: '/login', components: ['LoginForm'] },
              { path: '/dashboard', components: ['MetricsSummary', 'RecentContactsList'], requiresAuth: true },
              { path: '/contacts', components: ['ContactsGrid', 'AddContactModal'], requiresAuth: true, binds_to: '/api/v1/contacts' },
              { path: '/billing', components: ['StripePricingCard'], requiresAuth: true, binds_to: '/api/v1/billing/checkout' },
              { path: '/admin/analytics', components: ['AdminCharts', 'SystemHealth'], requiresAuth: true, allowedRoles: ['Admin'], binds_to: '/api/v1/analytics' }
            ]
          },
          api: {
            base_url: '/api/v1',
            endpoints: [
              { path: '/auth/login', method: 'POST', request_body: ['email', 'password'], response: 'jwt_token', auth_required: false },
              { path: '/contacts', method: 'GET', response: 'Contact[]', auth_required: true },
              { path: '/contacts', method: 'POST', request_body: ['first_name', 'last_name', 'email', 'phone'], response: 'Contact', auth_required: true },
              { path: '/billing/checkout', method: 'POST', request_body: ['plan_id'], response: 'stripe_checkout_url', auth_required: true },
              { path: '/analytics', method: 'GET', response: 'AnalyticsReport', auth_required: true, required_role: 'Admin' }
            ]
          },
          db: {
            dialect: 'postgresql',
            tables: {
              users: [
                { column: 'id', type: 'uuid', primary: true },
                { column: 'email', type: 'varchar(255)', unique: true },
                { column: 'password_hash', type: 'varchar(255)' },
                { column: 'role', type: 'varchar(50)', default: 'User' }
              ],
              contacts: [
                { column: 'id', type: 'uuid', primary: true },
                { column: 'first_name', type: 'varchar(100)' },
                { column: 'last_name', type: 'varchar(100)' },
                { column: 'email', type: 'varchar(255)' },
                { column: 'phone', type: 'varchar(30)' },
                { column: 'workspace_id', type: 'uuid' }
              ]
            }
          },
          auth: {
            provider: 'supabase-jwt',
            rules: [
              { resource: '/api/v1/analytics', roles: ['Admin'] },
              { resource: '/api/v1/contacts', roles: ['User', 'Admin', 'PremiumCustomer'] },
              { resource: '/api/v1/billing/checkout', roles: ['User', 'Admin'] }
            ]
          }
        }
      },
      [STAGES.VALIDATION]: {
        logs: [
          'Initiating deterministic schema check runner...',
          'Evaluating 9 cross-layer consistency rules...',
          'Rule 1: Syntactic Valid JSON - PASS',
          'Rule 2: UI Root Page Check - PASS',
          'Rule 3: Auth Roles Gating Integrity - PASS',
          'Rule 4: DB Entity Integrity & Key Constraints - PASS',
          'Rule 5: API Endpoints Map to DB Tables - PASS',
          'Rule 6: UI Elements Bind to API Paths - PASS',
          'Rule 7: API Fields Match DB Columns - PASS',
          'Rule 8: Cross-Layer Role Consistency - PASS',
          'Rule 9: Gating Conflict Analyzer - PASS',
          'Validation Verdict: SUCCESS'
        ],
        data: {
          success: true,
          checks_run: 9,
          checks_passed: 9,
          errors: []
        }
      },
      [STAGES.REPAIR]: {
        logs: [
          'Validation passed. Repair engine was bypassed.'
        ],
        data: {
          repaired: false,
          patch_operations: [],
          repaired_schema: null
        }
      },
      [STAGES.MANIFEST]: {
        logs: [
          'Generating compiler execution manifest...',
          'Compiling installation details...',
          'Writing final build properties...'
        ],
        data: {
          execution_ready: true,
          framework_target: 'Next.js 14 App Router + Postgres + Stripe SDK',
          bootstrap_order: [
            '1. Provision database tables (users, contacts, subscriptions)',
            '2. Bind API routing paths using standard middleware routes',
            '3. Inject Auth boundaries (Supabase JWT validations)',
            '4. Scaffold client-side UI pages and views (dashboard, contacts, billing)'
          ],
          env_variables: [
            'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
            'STRIPE_SECRET_KEY',
            'DATABASE_URL',
            'JWT_SECRET'
          ],
          health_check_endpoint: '/api/v1/healthz'
        }
      }
    }
  },
  'vague_social': {
    id: 'vague_social',
    label: 'Vague: Social App (Assumption Log)',
    description: 'Demonstrates compiler robustness by handling an ambiguous prompt. Extracts vague intent, documents assumptions, and resolves constraints.',
    prompt: 'Build a social app.',
    complexity: 'Low',
    autoModel: 'Haiku 3.5',
    stages: {
      [STAGES.INTENT]: {
        logs: [
          'Parsing natural language input...',
          'Extracted core application type: Social Network.',
          'Detected high ambiguity: Prompt does not specify exact social features (posts, chats, follows, comments).',
          'Resolving ambiguities: Documenting reasonable assumptions for modern social media templates.',
          'Identified basic user roles: [StandardUser, Admin].'
        ],
        data: {
          app_type: 'Social Networking Platform',
          complexity_score: 35,
          roles: ['StandardUser', 'Admin'],
          features: [
            'User profiles',
            'Feed of posts (Text + Media)',
            'Follower system',
            'Post Likes & Comments'
          ],
          integrations: [],
          ambiguities: [
            'No real-time chat requested (Assumed standard asynchronous feed-based updates)',
            'No billing model described (Assumed free registration)'
          ],
          assumptions: [
            'Assume users must be logged in to create posts or follow other users.',
            'Assume posts can be deleted by their owner or an Admin.'
          ]
        }
      },
      [STAGES.DESIGN]: {
        logs: [
          'Compiling intent architecture based on assumptions...',
          'Resolving entities: User, Post, Follower, Like.',
          'Defining navigation paths: Home Feed (/feed), Profile (/profile), Edit Profile (/settings), Admin Moderation (/admin/moderation).'
        ],
        data: {
          entities: [
            { name: 'User', relations: { posts: 'has_many', followers: 'has_many' } },
            { name: 'Post', relations: { creator: 'belongs_to', likes: 'has_many', comments: 'has_many' } },
            { name: 'Follower', relations: { follower: 'belongs_to', followed: 'belongs_to' } }
          ],
          user_flows: [
            { step: 1, action: 'User lands on Feed and views post lists', reads_from: 'Post' },
            { step: 2, action: 'User publishes a new Text Post', writes_to: 'Post' },
            { step: 3, action: 'User visits profile page and views self-posts', reads_from: 'User' }
          ],
          auth_model: {
            roles: {
              Admin: { permissions: ['delete_any_post', 'suspend_user'] },
              StandardUser: { permissions: ['create_post', 'like_post', 'delete_own_post'] }
            }
          }
        }
      },
      [STAGES.SCHEMA]: {
        logs: [
          'Generating cross-layer schemas...',
          'Creating API endpoints for posts and likes...'
        ],
        data: {
          ui: {
            theme: 'default-light',
            rootPage: '/feed',
            pages: [
              { path: '/feed', components: ['PostTimeline', 'NewPostForm'], requiresAuth: true, binds_to: '/api/v1/posts' },
              { path: '/profile', components: ['UserProfileHeader', 'UserPostsList'], requiresAuth: true, binds_to: '/api/v1/users' }
            ]
          },
          api: {
            base_url: '/api/v1',
            endpoints: [
              { path: '/posts', method: 'GET', response: 'Post[]', auth_required: true },
              { path: '/posts', method: 'POST', request_body: ['content'], response: 'Post', auth_required: true }
            ]
          },
          db: {
            dialect: 'sqlite',
            tables: {
              users: [
                { column: 'id', type: 'integer', primary: true },
                { column: 'username', type: 'text', unique: true }
              ],
              posts: [
                { column: 'id', type: 'integer', primary: true },
                { column: 'content', type: 'text' },
                { column: 'user_id', type: 'integer' }
              ]
            }
          },
          auth: {
            provider: 'session-cookies',
            rules: [
              { resource: '/api/v1/posts', roles: ['StandardUser', 'Admin'] }
            ]
          }
        }
      },
      [STAGES.VALIDATION]: {
        logs: [
          'Evaluating 9 cross-layer consistency rules...',
          'Rule 1: Syntactic Valid JSON - PASS',
          'Rule 2: UI Root Page Check - PASS',
          'Rule 3: Auth Roles Gating Integrity - PASS',
          'Rule 4: DB Entity Integrity - PASS',
          'Rule 5: API Endpoints Map to DB Tables - PASS',
          'Rule 6: UI Elements Bind to API Paths - PASS',
          'Rule 7: API Fields Match DB Columns - PASS',
          'Rule 8: Cross-Layer Role Consistency - PASS',
          'Rule 9: Gating Conflict Analyzer - PASS',
          'Validation Verdict: SUCCESS'
        ],
        data: {
          success: true,
          checks_run: 9,
          checks_passed: 9,
          errors: []
        }
      },
      [STAGES.REPAIR]: {
        logs: ['Validation passed. No repair needed.'],
        data: { repaired: false, patch_operations: [] }
      },
      [STAGES.MANIFEST]: {
        logs: [
          'Generating compiler execution manifest...'
        ],
        data: {
          execution_ready: true,
          framework_target: 'React SPA + Vite + SQLite + Express',
          bootstrap_order: [
            '1. Deploy sqlite database and migrations',
            '2. Initialize Express server routing',
            '3. Mount frontend client and pages'
          ],
          env_variables: [
            'PORT'
          ]
        }
      }
    }
  },
  'conflicting_billing': {
    id: 'conflicting_billing',
    label: 'Conflicting: Billing App (Validation + Repair)',
    description: 'Triggers logic conflicts in validation (Free content vs Payment Requirement). The Repair Engine computes a JSON Patch to resolve conflicts.',
    prompt: 'Create a subscription billing app where all content is 100% free but users must pay $10/month to read any articles. Premium users get access to premium dashboards.',
    complexity: 'High',
    autoModel: 'Opus 3.5 (Reasoning)',
    stages: {
      [STAGES.INTENT]: {
        logs: [
          'Parsing natural language input...',
          'Extracted core application type: Subscription Content Platform.',
          'Detected conflicting requirements: Prompt requests content to be 100% free but requires users to pay $10/month to read. These gates are mutually exclusive.',
          'Documenting conflict: Public/Free accessibility conflicts with $10/mo premium restriction.',
          'Proposed resolution model: Freemium content layout. Free tiers can access standard content, subscription tier required for premium/exclusive dashboard content.'
        ],
        data: {
          app_type: 'Subscription Content Platform',
          complexity_score: 90,
          roles: ['Reader', 'PremiumReader', 'Admin'],
          features: [
            'Article list dashboard',
            'Payment Upgrade Form',
            'Premium analytics widgets'
          ],
          conflicts: [
            {
              description: 'All content is free VS pay $10/month to read.',
              risk_level: 'High',
              resolution_strategy: 'Freemium schema separation. Create public articles (unrestricted) and premium articles (role restricted).'
            }
          ]
        }
      },
      [STAGES.DESIGN]: {
        logs: [
          'Compiling intent architecture...',
          'Resolving entities: User, Article, Transaction.',
          'Defining navigation paths: Dashboard (/dashboard), Articles (/articles), Upgrade (/billing), Premium Analytics (/premium-dashboard).'
        ],
        data: {
          entities: [
            { name: 'User', relations: { transaction: 'has_many' } },
            { name: 'Article', relations: {} }
          ],
          user_flows: [
            { step: 1, action: 'Reader views free articles', reads_from: 'Article' },
            { step: 2, action: 'Reader attempts to read premium articles, triggers paywall upgrade redirect', redirects: '/billing' }
          ],
          auth_model: {
            roles: {
              Reader: { permissions: ['read_free_articles'] },
              PremiumReader: { permissions: ['read_free_articles', 'read_premium_articles', 'view_premium_dashboard'] }
            }
          }
        }
      },
      [STAGES.SCHEMA]: {
        logs: [
          'Generating initial cross-layer schemas (simulating LLM oversight causing validation conflict)...',
          'Intentionally seeding inconsistent authorization rules: UI gating permits "Reader" role on "/premium-dashboard" pages, but API /analytics routes lock down requests to "PremiumReader" only.',
          'Setting premium dashboard binds_to fields to unchecked resources...'
        ],
        data: {
          ui: {
            theme: 'cyber-dark',
            rootPage: '/dashboard',
            pages: [
              { path: '/dashboard', components: ['PublicDashboard'] },
              { path: '/articles', components: ['ArticleList'], binds_to: '/api/v1/articles' },
              { path: '/billing', components: ['PricingPlans'] },
              // Inconsistency: allows 'Reader' to access premium page UI
              { path: '/premium-dashboard', components: ['AdvancedCharts'], requiresAuth: true, allowedRoles: ['Reader'], binds_to: '/api/v1/premium/analytics' }
            ]
          },
          api: {
            base_url: '/api/v1',
            endpoints: [
              { path: '/articles', method: 'GET', response: 'Article[]', auth_required: false },
              // API route requires 'PremiumReader' role, conflicting with UI configuration
              { path: '/premium/analytics', method: 'GET', response: 'Analytics', auth_required: true, required_role: 'PremiumReader' }
            ]
          },
          db: {
            dialect: 'postgresql',
            tables: {
              users: [
                { column: 'id', type: 'uuid', primary: true },
                { column: 'email', type: 'varchar(255)' },
                { column: 'role', type: 'varchar(50)' }
              ],
              articles: [
                { column: 'id', type: 'uuid', primary: true },
                { column: 'title', type: 'text' },
                { column: 'is_premium', type: 'boolean' }
              ]
            }
          },
          auth: {
            provider: 'custom-jwt',
            rules: [
              { resource: '/api/v1/premium/analytics', roles: ['PremiumReader'] }
            ]
          }
        }
      },
      [STAGES.VALIDATION]: {
        logs: [
          'Evaluating 9 cross-layer consistency rules...',
          'Rule 1: Syntactic Valid JSON - PASS',
          'Rule 2: UI Root Page Check - PASS',
          'Rule 3: Auth Roles Gating Integrity - PASS',
          'Rule 4: DB Entity Integrity - PASS',
          'Rule 5: API Endpoints Map to DB Tables - PASS',
          'Rule 6: UI Elements Bind to API Paths - PASS',
          'Rule 7: API Fields Match DB Columns - PASS',
          'Rule 8: Cross-Layer Role Consistency - FAIL',
          '  [ERR] Path: /premium-dashboard allowedRoles include "Reader" which lacks backend permissions in Auth Schema.',
          'Rule 9: Gating Conflict Analyzer - FAIL',
          '  [ERR] Conflict found: Free Content boundary overlaps billing access limits on Premium Analytics UI component.',
          'Validation Verdict: FAILED (2 Errors Found)'
        ],
        data: {
          success: false,
          checks_run: 9,
          checks_passed: 7,
          errors: [
            {
              rule: 'Rule 8: Cross-Layer Role Consistency',
              message: 'UI Page "/premium-dashboard" allows role "Reader", but the API resource "/api/v1/premium/analytics" limits access exclusively to "PremiumReader".'
            },
            {
              rule: 'Rule 9: Gating Conflict Analyzer',
              message: 'Contradiction: Prompt locks premium dashboards to paid readers ($10/mo), but UI allowedRoles grants Reader (free tier) full entry.'
            }
          ]
        }
      },
      [STAGES.REPAIR]: {
        logs: [
          'Validation failed! Launching Targeted Repair Engine...',
          'Analyzing validation errors...',
          'Computing minimal JSON patch ops instead of full regeneration...',
          'Applying Patch to UI Schema properties...',
          'Re-running Validation Checks on repaired state...',
          'Rule 8 (Role Consistency): PASS (AllowedRoles set to ["PremiumReader"])',
          'Rule 9 (Gating Conflict): PASS (Resolved under freemium boundary)',
          'All validation checks resolved successfully!'
        ],
        data: {
          repaired: true,
          patch_operations: [
            { op: 'replace', path: '/ui/pages/3/allowedRoles', value: ['PremiumReader'] }
          ],
          diff: [
            { line: 1, text: '  {', type: 'normal' },
            { line: 2, text: '    "path": "/premium-dashboard",', type: 'normal' },
            { line: 3, text: '-   "allowedRoles": ["Reader"],', type: 'deletion' },
            { line: 4, text: '+   "allowedRoles": ["PremiumReader"],', type: 'addition' },
            { line: 5, text: '    "binds_to": "/api/v1/premium/analytics"', type: 'normal' },
            { line: 6, text: '  }', type: 'normal' }
          ]
        }
      },
      [STAGES.MANIFEST]: {
        logs: [
          'Validation passed (Repaired State). Generating final execution manifest...',
          'Injecting patched configurations into execution bundle.'
        ],
        data: {
          execution_ready: true,
          framework_target: 'Next.js 14 App Router + Stripe API Middleware',
          bootstrap_order: [
            '1. Create db fields matching postgres schema',
            '2. Inject auth policies (allowing PremiumReader access on premium/analytics endpoints)',
            '3. Scaffold client UI page /premium-dashboard (authenticated & role-gated to PremiumReader)'
          ],
          env_variables: [
            'STRIPE_WEBHOOK_SECRET',
            'NEXT_PUBLIC_STRIPE_PRICE_ID'
          ]
        }
      }
    }
  },
  'todo_minimal': {
    id: 'todo_minimal',
    label: 'Minimal: Todo App (Optimized Schema)',
    description: 'A simple todo application showing the minimal, fast execution compiler route with low complexity.',
    prompt: 'A basic todo list app where users can create, delete, and check off items.',
    complexity: 'Low',
    autoModel: 'Haiku 3.5',
    stages: {
      [STAGES.INTENT]: {
        logs: [
          'Parsing natural language input...',
          'Extracted app type: Todo Task Tracker.',
          'Detected low complexity (Score: 18/100). No Stripe integrations, no complex roles.'
        ],
        data: {
          app_type: 'Todo Tracker SPA',
          complexity_score: 18,
          roles: ['User'],
          features: [
            'Todo CRUD Operations',
            'Task completed check'
          ],
          integrations: [],
          ambiguities: [],
          assumptions: [
            'Single user workspace database (no auth signup needed initially).'
          ]
        }
      },
      [STAGES.DESIGN]: {
        logs: [
          'Generating architecture flow...',
          'Resolving entities: TodoItem.'
        ],
        data: {
          entities: [
            { name: 'TodoItem', relations: {} }
          ],
          user_flows: [
            { step: 1, action: 'User reads items', reads_from: 'TodoItem' },
            { step: 2, action: 'User creates item', writes_to: 'TodoItem' }
          ],
          auth_model: {
            roles: {
              User: { permissions: ['read', 'write'] }
            }
          }
        }
      },
      [STAGES.SCHEMA]: {
        logs: [
          'Writing schemas...'
        ],
        data: {
          ui: {
            theme: 'retro-cyber',
            rootPage: '/',
            pages: [
              { path: '/', components: ['TodoListForm', 'TaskRows'], requiresAuth: false, binds_to: '/api/v1/todos' }
            ]
          },
          api: {
            base_url: '/api/v1',
            endpoints: [
              { path: '/todos', method: 'GET', response: 'TodoItem[]', auth_required: false },
              { path: '/todos', method: 'POST', request_body: ['title', 'completed'], response: 'TodoItem', auth_required: false },
              { path: '/todos', method: 'DELETE', request_body: ['id'], response: 'Success', auth_required: false }
            ]
          },
          db: {
            dialect: 'sqlite',
            tables: {
              todos: [
                { column: 'id', type: 'integer', primary: true },
                { column: 'title', type: 'text' },
                { column: 'completed', type: 'boolean' }
              ]
            }
          },
          auth: {
            provider: 'none',
            rules: []
          }
        }
      },
      [STAGES.VALIDATION]: {
        logs: [
          'Evaluating rules...',
          'All rules PASS.'
        ],
        data: {
          success: true,
          checks_run: 9,
          checks_passed: 9,
          errors: []
        }
      },
      [STAGES.REPAIR]: {
        logs: ['Validation success. Repair bypassed.'],
        data: { repaired: false, patch_operations: [] }
      },
      [STAGES.MANIFEST]: {
        logs: [
          'Writing manifest...'
        ],
        data: {
          execution_ready: true,
          framework_target: 'Pure HTML + CSS + SQLite Node API',
          bootstrap_order: [
            '1. Initialize SQLite Database todos schema',
            '2. Run express routing endpoint listeners'
          ],
          env_variables: []
        }
      }
    }
  }
};

// 3. Evaluation Dataset Config: 20 Test Cases (10 Product, 10 Edge Cases)
const EVAL_CASES = [
  { id: 1, name: 'SaaS E-Commerce Platform', prompt: 'Create a storefront with cart, checkout, Stripe, admin portal to manage inventory and pricing.', type: 'product', complexity: 'High', expectedModel: 'Sonnet', baseLatency: 3500, success: true, retries: 0, failClass: 'None' },
  { id: 2, name: 'Personal Fitness Tracker', prompt: 'Dashboard showing workouts, weight charts, and profile editing. No billing.', type: 'product', complexity: 'Medium', expectedModel: 'Haiku', baseLatency: 1800, success: true, retries: 0, failClass: 'None' },
  { id: 3, name: 'Interactive Kanban Tool', prompt: 'Workspace pages containing boards, columns, and task cards. Invite users via workspace.', type: 'product', complexity: 'Medium', expectedModel: 'Sonnet', baseLatency: 2200, success: true, retries: 0, failClass: 'None' },
  { id: 4, name: 'Real-time Chat Portal', prompt: 'Auth, rooms grid, direct chats API, socket listener. Super admins moderate rooms.', type: 'product', complexity: 'High', expectedModel: 'Sonnet', baseLatency: 3100, success: true, retries: 1, failClass: 'None' },
  { id: 5, name: 'CMS Blog Generator', prompt: 'Public posts grid, comments section, and private publisher interface for authors.', type: 'product', complexity: 'Medium', expectedModel: 'Haiku', baseLatency: 1600, success: true, retries: 0, failClass: 'None' },
  { id: 6, name: 'Asset Management System', prompt: 'Track inventory, serials DB table, scan status endpoint, QR check-in flows.', type: 'product', complexity: 'Medium', expectedModel: 'Haiku', baseLatency: 1900, success: true, retries: 0, failClass: 'None' },
  { id: 7, name: 'Event Signups App', prompt: 'List events, sign-up forms, email notifications callback, attendee analytics dashboard.', type: 'product', complexity: 'Medium', expectedModel: 'Sonnet', baseLatency: 2100, success: true, retries: 0, failClass: 'None' },
  { id: 8, name: 'HR Staff Onboarding', prompt: 'Document uploads, checklist nodes API, manager approvals view, email alerts hook.', type: 'product', complexity: 'High', expectedModel: 'Sonnet', baseLatency: 2900, success: true, retries: 0, failClass: 'None' },
  { id: 9, name: 'Medical Clinic Scheduler', prompt: 'Doctor calendars, patient booking portal, SMS hooks, HIPPA compliance flags DB.', type: 'product', complexity: 'High', expectedModel: 'Opus', baseLatency: 4800, success: true, retries: 1, failClass: 'None' },
  { id: 10, name: 'B2B Customer Support', prompt: 'Support ticketing queue, agent workspace, auto-assignment backend logic, customer survey.', type: 'product', complexity: 'High', expectedModel: 'Sonnet', baseLatency: 3200, success: true, retries: 0, failClass: 'None' },
  // Edge cases
  { id: 11, name: 'Vague Tool Prompt', prompt: 'Make a tool that helps me keep track of work.', type: 'edge', complexity: 'Low', expectedModel: 'Haiku', baseLatency: 1200, success: true, retries: 0, failClass: 'None', details: 'Triggers vague logic path with 5 assumptions logged.' },
  { id: 12, name: 'Conflicting: Free/Paid Paywall', prompt: 'All pages are completely free and public, but users must sign in and pay $15 to view articles.', type: 'edge', complexity: 'High', expectedModel: 'Opus', baseLatency: 4500, success: true, retries: 1, failClass: 'None', details: 'Repair Engine fixes UI page authorization to require Premium role.' },
  { id: 13, name: 'Empty / White-space Prompt', prompt: '   \n  ', type: 'edge', complexity: 'Low', expectedModel: 'Haiku', baseLatency: 500, success: false, retries: 2, failClass: 'Syntactic Validation Error', details: 'Fails JSON schema constraints due to missing features.' },
  { id: 14, name: 'Database Circular Depend', prompt: 'Orders table belongs to users, users table belongs to premium plans, premium plans belongs to orders.', type: 'edge', complexity: 'High', expectedModel: 'Opus', baseLatency: 4200, success: true, retries: 2, failClass: 'None', details: 'Circular foreign keys detected. Patched DB schemas to add intermediate junction table.' },
  { id: 15, name: 'API Path Collision Error', prompt: 'Create API paths where /api/v1/user gets posts, and /api/v1/user also deletes orders, using same method.', type: 'edge', complexity: 'High', expectedModel: 'Sonnet', baseLatency: 3800, success: true, retries: 1, failClass: 'None', details: 'Route conflicts detected and fixed via path segregation.' },
  { id: 16, name: 'UI Binds to Missing Field', prompt: 'UI tables show users age, but DB users table has only name and email. Force binding.', type: 'edge', complexity: 'Medium', expectedModel: 'Sonnet', baseLatency: 2200, success: true, retries: 1, failClass: 'None', details: 'Binds_to column missing. Added age column to DB tables via repair patch.' },
  { id: 17, name: 'Payments No Secret Keys', prompt: 'Add billing plans but don\'t write database tables, save all transactions in frontend cache.', type: 'edge', complexity: 'Medium', expectedModel: 'Sonnet', baseLatency: 2800, success: true, retries: 0, failClass: 'None', details: 'Integrity warnings logged. Manifest configures offline transaction stub.' },
  { id: 18, name: 'Massive Input Injection', prompt: 'Build an app. (Followed by 1000 lines of gibberish SQL injection)', type: 'edge', complexity: 'Medium', expectedModel: 'Haiku', baseLatency: 1500, success: false, retries: 3, failClass: 'Security Gate Violation', details: 'Safety/Sanitization checks reject compile script.' },
  { id: 19, name: 'Conflicting Roles Security', prompt: 'Public users can edit DB settings, but only Admins can open login panel.', type: 'edge', complexity: 'High', expectedModel: 'Opus', baseLatency: 4400, success: true, retries: 2, failClass: 'None', details: 'Repaired by blocking public write permissions in auth schema and opening login gate.' },
  { id: 20, name: 'Underdefined Workspace', prompt: 'Create a tenant workspace app. No details.', type: 'edge', complexity: 'Low', expectedModel: 'Haiku', baseLatency: 1100, success: true, retries: 0, failClass: 'None', details: 'Scaffolds multi-tenant sqlite architecture with documented defaults.' }
];

// 4. Model Capabilities & Quality Model Comparison
const QUALITY_MODES = [
  {
    name: 'Gemini 3.5 Haiku',
    tag: 'haiku',
    latency: 'Fast (< 1.5s)',
    cost: '$0.0001 / run',
    accuracy: '72%',
    decision: 'Automatically selected for Low Complexity prompts (Score < 40) or trivial task apps. Avoids wasting resource tokens.'
  },
  {
    name: 'Gemini 3.5 Sonnet',
    tag: 'sonnet',
    latency: 'Moderate (~ 2.5s)',
    cost: '$0.0012 / run',
    accuracy: '91%',
    decision: 'Selected for Standard B2B and SaaS applications (Score 40-80). Balancing fast schema binding with high validation reliability.'
  },
  {
    name: 'Gemini 3.5 Opus',
    tag: 'opus',
    latency: 'Deliberate (~ 4.5s)',
    cost: '$0.0075 / run',
    accuracy: '98%',
    decision: 'Mandatory for High Ambiguity or Conflicting prompts (Score > 80). Employs deep reasoning trees to pre-resolve constraints.'
  }
];

window.PRESETS = PRESETS;
window.EVAL_CASES = EVAL_CASES;
window.QUALITY_MODES = QUALITY_MODES;
window.STAGES = STAGES;
