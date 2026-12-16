import { SelectItem } from 'primeng/api';
import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-oper-empresa',
  templateUrl: 'lov.empresa.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovEmpresaComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoConcepto = new EventEmitter();
  displayLov = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisEmpresaProveedora', 'EMPRESAPROVEEDORA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }
  public ejecutarCons(event) {
    this.consultar();
  }
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nempresa', 'i.pk.cpersona = t.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'teidentificacion', 'i.pk.cpersona = t.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'tipoidentificacdetalle', 'tipoempidentificacion', 'i.pk.cpersona = t.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'tipodepersona', 'tempresa', 'i.pk.cpersona = t.cpersona');
    consulta.setCantidad(20);
    this.addConsulta(consulta);
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  public seleccionaRegistro(evento) {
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
