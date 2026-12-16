import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { FileUploadModule } from 'primeng/fileupload';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-reasig-masiv-cobranzaabogado',
  templateUrl: 'gestorCobranzaAbogados.html',
  standalone: true,
  imports: [SharedModule, FileUploadModule],
})
export class GestorCobranzaAbogadosComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('asesoractual', { static: false })
  private lovUsuariosActual: LovUsuariosComponent;

  @ViewChild('asesordestino', { static: false })
  private lovUsuariosDestino: LovUsuariosComponent;

  public listaRegistrosMigrados: any = [];
  public listaRegistrosErrores: any = [];
  public migrado: String = "";
  public archivoErrores: boolean;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'REASIGMASIVASESOR', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.rqMantenimiento.cpersonaactual = this.mcampos.cpersonaactual;
    this.rqMantenimiento.cpersonadestino = this.mcampos.cpersonadestino;
    super.grabar();
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod == "OK") {
      this.listaRegistrosMigrados = resp.listaRegistrosMigrados;
      this.migrado = resp.migrado;
      this.listaRegistrosErrores = resp.listaRegistrosErrores;
      this.archivoErrores = resp.archivoErrores;
    }

  }


  mostrarLovUsuariosActual(): void {
    this.lovUsuariosActual.showDialog();
  }

  fijarLovUsuariosActualSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersonaactual = reg.registro.mdatos.cpersona;
      this.mcampos.npersonaactual = reg.registro.mdatos.npersona;
    }
  }

  mostrarLovUsuariosDestino(): void {
    this.lovUsuariosDestino.showDialog();
  }

  fijarLovUsuariosDestinoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersonadestino = reg.registro.mdatos.cpersona;
      this.mcampos.npersonadestino = reg.registro.mdatos.npersona;
    }
  }

  onSelectArchivoRegla(event) {

    const file = event.files[0];

    this.rqMantenimiento.mdatos.nombrearchivo = file.name;
    this.nombreArchivoGeneral = file.name;

    const fReader = new FileReader();
    fReader.addEventListener('loadend', this.actualizaArchivoRegla);
    fReader.readAsArrayBuffer(file);
    // fReader.readAsText(file);
    // fReader.readAsBinaryString(file);

  }
  actualizaArchivoRegla = (event) => {
    // this.registro.mdatos.archivobytes = event.srcElement.result.split('base64,')[1];
    // this.rqMantenimiento.mdatos.archivobytes = event.srcElement.result;
    // this.rqMantenimiento.mdatos.archivobytes = event.srcElement.result;

    const binary = [];
    const bytes = new Uint8Array(event.srcElement.result);
    const length = bytes.byteLength;
    for (let i = 0; i < length; i++) {
      binary[i] = bytes[i];
    }
    this.rqMantenimiento.mdatos.archivobytes = binary;
  }

}
