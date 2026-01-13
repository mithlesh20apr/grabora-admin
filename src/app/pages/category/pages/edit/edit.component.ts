import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EditComponentCategory } from '../../../../shared/components/category/edit/edit.component';
import { PageBreadcrumbComponent } from '../../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
@Component({
  selector: 'app-edit',
  standalone: true,
  imports: [EditComponentCategory, CommonModule, PageBreadcrumbComponent],
  templateUrl: './edit.component.html',
  styleUrls: ['./edit.component.css']
})
export class EditComponent {
  
}
