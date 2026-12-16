import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-doc-manttipodocumento',
  templateUrl: 'docMantTipoDocumento.html',
  standalone: true,
  imports: [SharedModule]
})
export class DocMantTipoDocumentoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Input()
  public docTipoDocumento: BaseComponent;

  @Input()
  public docTipoDocumentoCampo: BaseComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'MANTTIPODOCUMENTO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  public obtenerlCamposPorTipoDocumento() {
    const lcampos = [];
    if (this.docTipoDocumento.registro == null) {
      return lcampos;
    }

    this.docTipoDocumentoCampo.mcampos.ctipodocumentoactual = this.docTipoDocumento.registro.pk.ctipodocumento;
    for (const i in this.docTipoDocumentoCampo.lregistros) {
      if (this.docTipoDocumentoCampo.lregistros.hasOwnProperty(i)) {
        const item = this.docTipoDocumentoCampo.lregistros[i];
        if (this.docTipoDocumento.registro.pk.ctipodocumento === item.pk.ctipodocumento) {
          lcampos.push(item);
        }
      }
    }
    return lcampos;
  }
}
