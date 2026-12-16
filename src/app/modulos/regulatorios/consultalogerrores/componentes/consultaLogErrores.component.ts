import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovDefinicionEstructurasComponent } from '../../lov/lovdefinicionestructuras/componentes/lov.definicionEstructuras.component';
import { EstructuraBitacoraComponent } from '../../estructurabitacora/componentes/estructuraBitacora.component';
import { ErrorCabeceraComponent } from '../../errorcabecera/componentes/errorCabecera.component';
import { ErrorCampoComponent } from '../../errorcampo/componentes/errorCampo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-consulta-log-errores',
  templateUrl: 'consultaLogErrores.html',
  standalone: true,
  imports: [SharedModule, LovDefinicionEstructurasComponent, EstructuraBitacoraComponent, ErrorCabeceraComponent, ErrorCampoComponent]
})
export class ConsultaLogErroresComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovDefinicionEstructurasComponent, { static: false })
  private lovDefEstructuras: LovDefinicionEstructurasComponent;

  @ViewChild(EstructuraBitacoraComponent, { static: false })
  private estructuraBitacora: EstructuraBitacoraComponent;

  @ViewChild(ErrorCabeceraComponent, { static: false })
  private errorCabecera: ErrorCabeceraComponent;

  @ViewChild(ErrorCampoComponent, { static: false })
  private errorCampo: ErrorCampoComponent;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'ABSTRACT', 'ARCHIVOCAMPOS', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
  }

  actualizar() { // Cuando doy confirmar se ejecuta
  }

  eliminar() {
  }

  cancelar() {
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mfiltros)) {
      this.mostrarMensajeError('FECHA REQUERIDA');
      return;
    }
    this.consultaBitacora();
    this.consultaCabecera();
    this.consultaCampo();

  }

  consultaBitacora() {
    this.estructuraBitacora.mfiltros.pk_centidad = this.mfiltros.pk_centidad;
    this.estructuraBitacora.mfiltros.pk_fproceso = this.fechaToInteger(this.mfiltros.ftrabajo);
    this.estructuraBitacora.mfiltros.pk_cestructura = this.mfiltros.pk_cestructura;
    this.estructuraBitacora.consultar();
  }
  consultaCabecera() {
    this.errorCabecera.mfiltros.pk_centidad = this.mfiltros.pk_centidad;
    this.errorCabecera.mfiltros.pk_cestructura = this.mfiltros.pk_cestructura;
    this.errorCabecera.mfiltros.pk_fproceso = this.fechaToInteger(this.mfiltros.ftrabajo);
    this.errorCabecera.consultar();
  }
  consultaCampo() {
    this.errorCampo.mfiltros.pk_centidad = this.mfiltros.pk_centidad;
    this.errorCampo.mfiltros.pk_cestructura = this.mfiltros.pk_cestructura;
    this.errorCampo.mfiltros.pk_fproceso = this.fechaToInteger(this.mfiltros.ftrabajo);
    this.errorCampo.consultar();
  }
  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    this.ejecutarConsultaCatalogos();
  }

  /**Muestra lov de Definicion de Estructuras */
  mostrarLovDefEstructuras(): void {
    this.lovDefEstructuras.showDialog();
  }
  /**Retorno de lov de usuarios. */
  fijarLovDefEstructurasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_centidad = reg.registro.pk.centidad;
      this.mfiltros.pk_cestructura = reg.registro.pk.cestructura;
      this.mfiltros.pk_ccampos = reg.registro.pk.ccampos;
      this.mcampos.nombre = reg.registro.nombre;
      this.consultar();
    }
  }

}
