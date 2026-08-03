# Core (`@core`)

Shared application primitives used by every feature module.

## Contents

| Export | Path | Role |
|--------|------|------|
| `BaseEntity` | `database/entities/base.entity.ts` (re-exported) | UUID `id`, timestamps, soft-delete `deletedAt`, audit `createdBy` / `updatedBy` |
| `BaseService<T>` | `base/base.service.ts` | CRUD helpers; `remove` = soft-delete, `hardRemove` = permanent |
| `BaseController` | `base/base.controller.ts` | Logger base for controllers |
| `BaseCrudController<T>` | `base/base.controller.ts` | Thin CRUD controller wrapping a `BaseService` |

## Usage

```ts
import { BaseService, BaseCrudController } from '@core/base';
import { Order } from '@entities/order.entity';

@Injectable()
export class OrderService extends BaseService<Order> {
  constructor(@InjectRepository(Order) repo: Repository<Order>) {
    super(repo);
  }
}
```

## Rules

- Prefer extending these classes over re-implementing CRUD.
- Soft-delete by default; call `hardRemove` only when a hard delete is required.
- Keep domain logic in feature modules under `src/modules/`, not here.

See the root [README](../../README.md) and [Usage Guide (PDF)](../../docs/Template-API-Usage-Guide.pdf) for full project docs.
