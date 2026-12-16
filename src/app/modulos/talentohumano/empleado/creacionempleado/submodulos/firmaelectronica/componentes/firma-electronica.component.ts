import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';

@Component({
  selector: 'app-firma-electronica',
  templateUrl: 'firma-electronica.html',
  standalone: true,
  imports: [SharedModule, FileUploadModule],
})
export class FirmaElectronicaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input()
  public readOnly!: boolean;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuEmpleado', 'FIRMAEMPLEADO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
    this.mcampos.camposfecha.finicio = null;
    this.mcampos.camposfecha.ffin = null;
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    this.registro.finicio = this.fechaToInteger(this.registro.mdatos.finicio);
    this.registro.ffin = this.fechaToInteger(this.registro.mdatos.ffin);
    this.registro.passwordfirma = this.registro.mdatos.passwordfirma;
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  consultar() {
    this.fijarFiltrosConsulta();
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nproveedor', 'i.pk.ccatalogo=t.cproveedorfirmaelectccatalogo and i.pk.cdetalle=t.cproveedorfirmaelectcdetalle');

    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    this.registro.finiciofirma = this.integerToDate(this.registro.finiciofirma);
    this.registro.ffinfirma = this.integerToDate(this.registro.ffinfirma);
    if (this.registro.passwordfirma !== null && this.registro.passwordfirma !== "") {
      this.registro.passwordfirma = atob(this.registro.passwordfirma);
    }
  }

  public getMantenimiento(posicion: any) {
    const mantenimiento = super.getMantenimiento(posicion);
    return mantenimiento;
  }

  grabar(): void {

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  public onSelectArchivo(event: any) {
    this.registro.passwordfirma = "";
    const file = event.files[0];
    this.rqMantenimiento.nombrearchivo = file.name;
    this.nombreArchivoGeneral = file.name;
    this.rqMantenimiento.extension = file.name.substr(file.name.lastIndexOf('.') + 1);

    const fReader = new FileReader();
    fReader.addEventListener('loadend', this.actualizaArchivo);
    fReader.readAsDataURL(file);
  }

  public onCancelArchivo(_: any) {
    this.rqMantenimiento.nombrearchivo = null;
    this.rqMantenimiento.extension = null;
    this.rqMantenimiento.archivobytes = null;
    this.nombreArchivoGeneral = null;
  }

  public actualizaArchivo = (event: any) => {
    this.rqMantenimiento.archivobytes = event.srcElement.result.split('base64,')[1];
  }
}
