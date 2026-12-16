import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { CatalogoDetalleComponent } from '../../../../generales/catalogos/componentes/_catalogoDetalle.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';

@Component({
  selector: 'app-lov-comp-negocio',
  templateUrl: 'lov.componentesNegocio.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective],
})
export class LovComponentesNegocioComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();
  displayLov = false;

  // @Input() hola;

  public ltiposcomponente: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenComponente', 'LOVCOMPONENTE', false, false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
    this.consultarCatalogos();
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.setCantidad(15);
    this.addConsulta(consulta);
    return consulta;
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    this.eventoCliente.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const catalogoDetalle = new CatalogoDetalleComponent(this.router, this.appService);
    catalogoDetalle.mfiltros.pk_ccatalogo = 2;
    const conTiposComp = catalogoDetalle.crearDtoConsulta();
    this.addConsultaCatalogos('TIPOSCOMPONENTES', conTiposComp, this.ltiposcomponente, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

}
