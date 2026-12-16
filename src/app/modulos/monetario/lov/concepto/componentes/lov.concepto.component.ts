import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-lov-concepto',
  templateUrl: 'lov.concepto.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovConceptoComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoConcepto = new EventEmitter();
  displayLov = false;

  public lclase: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TmonConcepto', 'CONCEPTOPORTRANSACCION', false, false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    this.mfiltros.activo = true;
    consulta.setCantidad(20);
    this.addConsulta(consulta);
    this.rqConsulta.CODIGOCONSULTA = 'CONCEPTOPORTRANSACCION';
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (this.mod === 4 && this.tran === 10 && !this.estaVacio(resp.CONCEPTOPORTRANSACCION)) {
      const cconcepto = new Set([3, 1]);
      this.lregistros = resp.CONCEPTOPORTRANSACCION.filter(item =>
        cconcepto.has(item.cconcepto)
      );
    }
  }

  seleccionaRegistro(evento: any) {
    this.eventoConcepto.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.lregistros = [];
    this.mfiltros = {};
    this.displayLov = true;
  }

}
