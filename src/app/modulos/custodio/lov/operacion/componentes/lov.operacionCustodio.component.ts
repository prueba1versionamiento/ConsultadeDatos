import { Component, OnInit, Output, EventEmitter, ViewChild, Input, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-operacion-custodio',
  templateUrl: 'lov.operacionCustodio.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective, LovPersonasComponent]
})
export class LovOperacionCustodioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Input() componentePadre: BaseComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  public lovPersonas: LovPersonasComponent;

  @Output() eventoOperCustodio = new EventEmitter();
  displayLov = false;

  public busquedaPorCliente = true;

  constructor(router: Router, appService: AppService, public alertService: AlertService) {
    super(router, appService, 'TcusDocumento', 'LOVCUSTODIODOCUMENTO', false, true);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  ngAfterViewInit(): void {
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cdocumento', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TcusTipoDocumento', 'nombre', 'ndocumento', 'i.pk=t.pk.ctipodocumento');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = 1 ');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
    consulta.addSubquery('TcusEstatus', 'nombre', 'nestatus', 'i.pk=t.cestatus');
    this.addConsulta(consulta);
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  private fijarFiltrosConsulta() {
  }

  seleccionaRegistro(evento: any) {
    this.eventoOperCustodio.emit({ registro: evento.data });
    this.mcampos.cdocumento = evento.data.pk.cdocumento;
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialogPersona() {
    this.lovPersonas.displayLov = true;
  }

  /**Retorno de lov de emisor. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mcampos.tipoidentificacion = reg.registro.tipoidentificacion;
      if (this.mod === 7 && this.tran === 175) {
        this.mfiltros.pk_ctipodocumento = this.componentePadre.mfiltrosigual.pk_ctipodocumento;
        this.mfiltrosesp.cestatus = 'in (\'RDS\',\'ENS\')';
      }
      this.mfiltrosigual.cpersona = reg.registro.cpersona;
      this.consultar();
      this.showDialog();
    }
  }

  showDialog() {
    this.displayLov = true;
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovCustodioDocumentos(): void {
    super.limpiarMensajes();
    this.showDialogPersona();
  }

}