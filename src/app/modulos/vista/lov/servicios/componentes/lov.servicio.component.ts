import { SelectItem } from 'primeng/api';
import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';


@Component({
  selector: 'app-servicio-empresa',
  templateUrl: 'lov.servicio.html',
  standalone: false
})
export class LovServiciosEmpresaComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoConcepto = new EventEmitter();
  displayLov = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisServicio', 'SERVICIO', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.rqConsulta.grabarlog = '0';
  }

  public ejecutarCons(event) {
    this.consultar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta('TvisServicio', 'Y', 't.cempresa', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 20;
    consulta.addSubquery('TvisEmpresaProveedora', 'cpersona', 'cpersona', 'i.pk = t.cempresa');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nempresa', 'i.pk.cpersona = (select e.cpersona from TvisEmpresaProveedora e where e.pk = t.cempresa)');
    consulta.addSubquery('TvisServicioConceptoMf', 'nombre', 'nombremf', 'i.pk = t.cconcepto');
    consulta.addSubquery('TvisServicioConceptoMf', 'codigomf', 'codigomf', 'i.pk = t.cconcepto');
    consulta.addSubquery('TvisServicioCategoria', 'nombre', 'nombrebce', 'i.pk = t.ccategoria');
    consulta.addSubquery('TvisServicioCategoria', 'codigobce', 'codigobce', 'i.pk = t.ccategoria');
    consulta.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.cfrecuecia');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }


  /**Se llama automaticamente luego de ejecutar una consulta. */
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
    this.displayLov = true;
  }

}
