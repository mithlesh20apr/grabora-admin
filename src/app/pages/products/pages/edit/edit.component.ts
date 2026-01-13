import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageBreadcrumbComponent } from '../../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { EditComponentProducts } from '../../../../shared/components/products/pages/edit/edit.component';
@Component({
  selector: 'app-edit',
  imports: [CommonModule, PageBreadcrumbComponent, EditComponentProducts],
  templateUrl: './edit.component.html',
  styleUrls: ['./edit.component.css']
})
export class EditComponent {

}
