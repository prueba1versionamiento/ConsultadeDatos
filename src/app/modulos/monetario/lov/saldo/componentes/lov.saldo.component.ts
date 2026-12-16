import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { ClaseComponent } from '../../../../monetario/clase/componentes/clase.component';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-saldo',
  templateUrl: 'lov.saldo.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovSaldoComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoTmonsaldo = new EventEmitter();
  displayLov = false;

  public lclase: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TmonSaldo', 'LOVTMONSALDO', false, false);
  }
  // cantidad de registros a consultar.
  public cantidad = 100;

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    this.consultarCatalogos();
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  consultar() {
    this.crearDtoConsulta();
    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TmonTipoSaldo', 'nombre', 'nnombre', 'i.pk = t.ctiposaldo');
    consulta.setCantidad(this.cantidad);
    this.addConsulta(consulta);
    return consulta;
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    this.eventoTmonsaldo.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const claseComponent = new ClaseComponent(this.router, this.appService);
    const conModClase = claseComponent.crearDtoConsulta();
    this.addConsultaCatalogos(claseComponent.alias, conModClase, this.lclase, super.llenaListaCatalogo);

    this.ejecutarConsultaCatalogos();

  }
}
