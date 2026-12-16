import { AfterViewInit, Component, OnInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovAgenciasComponent } from '@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component';
import { LovOperPlazoComponent } from '../../lov/oper/componentes/lov.operPlazo.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-premiopersona',
  templateUrl: 'registroaprobacionpremio.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovOperPlazoComponent, LovAgenciasComponent]
})
export class registroaprobacionpremio extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  @ViewChild(LovAgenciasComponent, { static: true })
  public lovAgencias: LovAgenciasComponent;
  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaPremio', 'PREMIO', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }
  ngAfterViewInit() {
  }

  crearNuevo() {
  }

  actualizar() {
    super.actualizar();
    if (this.registro.cestatus === 'PEN') {
      this.registro.cestatus = 'ING';
    } else {
      this.registro.cestatus = 'PEN';
    }
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
    super.consultar();
  }

  //Mostrar lov de opreraciones plazo  
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.showDialogPersona();
  }

  //Mostrar lov de agencias
  public mostrarLovAgencias(): void {
    this.lovAgencias.showDialog();
  }

  public fijarLovAgenciasSelected(reg: any): void {
    if (reg.registro !== undefined && reg.registro.pk.csucursal != this.mcampos.csucursal) {
      this.mcampos.csucursal = reg.registro.pk.csucursal;
      this.mcampos.cagencia = reg.registro.pk.cagencia;
      this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;
      this.consultarPremios();
    }
  }

  fijarLovOperacionPlazoSelec(reg: any): void {
    this.limpiarMensajes();
    this.mcampos.coperacion = reg.registro.coperacion;
    this.consultarPremiosPersona();
  }
  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  public grabar(): void {
    this.lmantenimiento = [];
    // this.rqMantenimiento.esnuevo = false;
    // this.rqMantenimiento.actualizar = true;
    this.crearDtoMantenimiento();
    super.grabar();

  }

  validaGrabar() {
    return true;
  }
  public aprobarPremio(reg: any) {
    super.selectRegistro(reg);
    this.actualizar();
    console.log(this.lregistros);
  }

  public abrirModal(reg: any) {
    super.selectRegistro(reg);
    super.actualizar();
    this.mostrarDialogoGenerico = true;
  }

  public negar() {
    this.registro.cestatus = 'ANU';
    this.mostrarDialogoGenerico = false;
  }

  public aprobar() {
    this.registro.cestatus = 'PEN';
    this.mostrarDialogoGenerico = false;
  }

  public estadoBotonPremio(reg: any): boolean {
    return reg.cestatus === 'PEN';
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);

  }

  public postCommit(resp: any) {
    if (resp.cod == "OK") {
      this.lovAgencias.limpiarMensajes;
      this.mostrarMensajeSuccess("TRANSACCIÓN REALIZADA CORRECTAMENTE");
      this.consultar();
    }
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**consulta premios por agencia */
  public consultarPremios() {
    this.crearDtoConsultaPremios();
    this.consultar()
  }

  /**Muestra lov de personas */
  public crearDtoConsultaPremios() {
    this.mfiltros = {};
    this.mfiltros.cagencia = this.mcampos.cagencia;
    this.mfiltros.csucursal = this.mcampos.csucursal;
    this.mfiltros.cestatus = "ING";
    this.mfiltrosesp = {};
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, {});
    this.addConsulta(consulta);
    return consulta;
  }

  /**consulta premios por agencia */
  public consultarPremiosPersona() {
    this.crearDtoConsultaPremiosPersona();
    this.consultar()
  }

  /**Muestra lov de personas */
  public crearDtoConsultaPremiosPersona() {
    this.mfiltros = {};
    this.mfiltros.pk_coperacion = this.mcampos.coperacion;
    this.mfiltros.cestatus = "ING";
    this.mfiltrosesp = {};
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, {});
    this.addConsulta(consulta);
    return consulta;
  }

  manejarDatosLovOperacionPlazo(reg: any): void {
    this.limpiarMensajes();
    this.mcampos.coperacion = reg.OPERACION[0].coperacion;
    this.consultarPremiosPersona();
  }


}
