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
  selector: 'app-lov-tipo-producto',
  templateUrl: 'lov.tipoProducto.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovTipoProductoComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();
  displayLov = false;

  cmodulo = 0;
  cproducto = 0;

  public lmodulo: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenTipoProducto', 'LOVTIPOPRODUCTO', false, true);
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
    this.mfiltros.pk_cmodulo = this.cmodulo;
    this.mfiltros.pk_cproducto = this.cproducto;
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ctipoproducto', this.mfiltros, this.mfiltrosesp);
    consulta.setCantidad(15);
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

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_cmodulo = 0;
    this.mfiltros.pk_cmodulo = 0;
  }

  seleccionaRegistro(evento: any) {
    this.eventoCliente.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog(cmodulo: any, cproducto: any) {
    this.cmodulo = cmodulo;
    this.cproducto = cproducto;
    this.displayLov = true;
  }
}
