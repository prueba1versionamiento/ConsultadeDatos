import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { BitacoraComponent } from '../componentes/_bitacora.component';
import { BitacoraErroresComponent } from '../componentes/_bitacoraErrores.component';

@Component({
  selector: 'app-carga-archivos',
  templateUrl: 'cargaArchivos.html',
  standalone: true,
  imports: [SharedModule, FileUploadModule, BitacoraComponent, BitacoraErroresComponent],
})
export class CargaArchivosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lmodulos: SelectItem[] = [{ label: '...', value: null }];

  public ltipoarchivo: SelectItem[] = [];
  public ltipobancos: SelectItem[] = [];
  public ltipobancoscuentas: SelectItem[] = [];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  private lbancosAux = [];
  public ltipoarchivototal = [];



  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CARGAARCHIVOS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // NO APLICA
  }

  actualizar() {
    // NO APLICA
  }

  eliminar() {
    // NO APLICA
  }

  cancelar() {
    // NO APLICA
  }

  public selectRegistro(registro: any) {
    // NO APLICA
  }

  consultar() {
    // NO APLICA
  }

  public postQuery(resp: any) {
  }

  grabar(): void {

    if (this.estaVacio(this.rqMantenimiento.cbanco)) {
      this.mostrarMensajeError('BANCO REQUERIDO');
      return;
    }

    if (this.estaVacio(this.rqMantenimiento.numerocuenta)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.rqMantenimiento.archivobytes)) {
      this.mostrarMensajeError('ARCHIVO REQUERIDO');
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
    super.grabar({ multiplecommit: false });
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {
      super.mostrarMensajeSuccess(resp.msgusu);
    }

  }

  validaGrabar() {
    return super.validaGrabar();
  }

  seleccionTipoArchivo(event: any) {
    this.rqMantenimiento.ctipoarchivo = event.value;
  }

  onSelectArchivo(event: any) {
    const file = event.files[0];
    this.rqMantenimiento.nombrearchivo = file.name;
    this.rqMantenimiento.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
    this.nombreArchivoGeneral = file.name;

    const fReader = new FileReader();
    fReader.addEventListener('loadend', this.actualizaArchivo);
    fReader.readAsDataURL(file);
  }

  actualizaArchivo = (event) => {
    this.rqMantenimiento.archivobytes = event.srcElement.result.split('base64,')[1];
  }

  onCancelArchivo(event) {
    this.rqMantenimiento.nombrearchivo = null;
    this.rqMantenimiento.extension = null;
    this.rqMantenimiento.archivobytes = null;
  }

  cambiaModulo() {
    this.ltipoarchivo = [];

    this.ltipoarchivo.push({ label: '...', value: null });

    for (const item of this.ltipoarchivototal) {
      if (item.pk.cmodulo == this.rqMantenimiento.cmoduloarchivo && item.activo) {
        this.ltipoarchivo.push({ label: item.nombre, value: item.pk.ctipoarchivo });
      }
    }

  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', this.filtroModulo(), {});
    consultamod.cantidad = 200;
    this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

    const consTipoArchivo = super.crearConsulta('TgenCargaArchivo', 'Y', 't.nombre', this.filtroCargaArchivo(), {});
    consTipoArchivo.cantidad = 30;
    this.addConsultaCatalogos('TIPOARCHIVO', consTipoArchivo, null, null, null);

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    const listaCuenta = resp.BANCOS
    if (listaCuenta) {
      this.lbancosAux = listaCuenta;
      let uniqueValues = new Set();
      this.ltipobancos = [];

      this.ltipobancos.push({ label: '...', value: null });
      listaCuenta.forEach(element => {
        let nombreBanco = element.mdatos.mnombre;
        let cbanco = element.pk.cbanco;

        if (!uniqueValues.has(cbanco)) {
          uniqueValues.add(cbanco);
          this.ltipobancos.push({ value: cbanco, label: nombreBanco });
        }
      });

    }

    const ltipoarchivo = resp.TIPOARCHIVO;
    if (ltipoarchivo) {
      this.ltipoarchivototal = resp.TIPOARCHIVO;
      this.rqMantenimiento.cmoduloarchivo = this.lmodulos[1].value;
      this.cambiaModulo();
    }

  }

  private filtroCargaArchivo() {
    if (this.mod == 10 && this.tran == 518) { // CARGA ARCHIVO DE CONVENIO DE PAGOS
      return { pk_cmodulo: 10 };
    }
    return {};
  }
  private filtroModulo() {
    if (this.mod == 10 && this.tran == 518) { // CARGA ARCHIVO DE CONVENIO DE PAGOS
      return { pk: 10 };
    }
    return {};
  }


  /* consulta lista de cuentas segun el  mfiltros banco*/
  consultarCuentas(): any {

    switch (this.rqMantenimiento.cbanco) {
      case 10:
        this.rqMantenimiento.ctipoarchivo = "CBANP";
        break;

      default:
        this.rqMantenimiento.ctipoarchivo = null;
    }

    this.rqMantenimiento.numerocuenta = null;
    this.ltipobancoscuentas = [];

    this.ltipobancoscuentas.push({ label: '...', value: null });
    this.lbancosAux.forEach(element => {
      if (element.pk.cbanco === this.rqMantenimiento.cbanco) {
        let label = element.pk.numerocuenta;
        let numerocuenta = element.pk.numerocuenta;

        this.ltipobancoscuentas.push({ value: numerocuenta, label: label });
      }

    });

  }

  consultarCatalogBancos(): any {
    this.lbancosAux = [];
    this.ltipobancos = [];
    this.ltipobancoscuentas = [];

    this.rqMantenimiento.numerocuenta = null;
    this.rqMantenimiento.cbanco = null;
    this.encerarConsultaCatalogos();

    const consultacuentabanco = super.crearConsulta('TcajBancoCuentas', 'Y', 't.pk', { "csucursal": this.rqMantenimiento.csucurssal }, { "pk_cbanco": `in (select i.pk from TcajBanco i where i.esbanco = 1)` }, null);
    consultacuentabanco.addSubquery('TcajBanco', 'nombre', 'mnombre', 'i.pk = t.pk.cbanco');
    consultacuentabanco.cantidad = 100;
    this.addConsultaCatalogos('BANCOS', consultacuentabanco, null, null, 'pk');

    this.ejecutarConsultaCatalogos();
  }


  obtenercuentacontable() {
    console.log('verificando')
    this.rqMantenimiento.ncuentacontable = this.lbancosAux.find(element => element.pk.numerocuenta == this.rqMantenimiento.numerocuenta).codigocontable;
  }



}
